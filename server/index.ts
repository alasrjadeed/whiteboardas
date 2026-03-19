import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { nanoid } from 'nanoid';
import { generateRoomToken, verifyRoomToken, generateRoomPIN, generateStudentToken } from "../src/lib/roomAuth";
import { LICENSES, LicenseType, getSeatLimit, getMaxExpiration } from "../src/lib/licenses";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const PORT = 4173;

  interface Room {
    teacherId: string | null;
    teacherName?: string;
    coTeachers?: string[];  // NEW: Co-teaching support
    students: Record<string, any>;
    waiting: Record<string, any>;
    isLocked: boolean;
    hideNames: boolean;
    attendance: Record<string, any>;
    startTime: string | null;
    expiresAt?: number;  // NEW: Session expiration
    teacherLines?: any[];
    assignments?: any[];
    presentations?: any[];
    notes?: string;
    currentPoll?: any;
    externalVideoUrl?: string;
    statuses?: Record<string, string>;
    googleStudents?: any[];
    studentStatuses?: Record<string, string>;
    audioStatus?: Record<string, boolean>;
    license?: LicenseType;  // NEW: License type
    pin?: string;  // NEW: Room PIN
    token?: string;  // NEW: Room token
    settings?: {
      maxStudents: number;
      duration: number;
      lobby: boolean;
      password?: string;
      recording?: boolean;
    };
  }

  const rooms: Record<string, Room> = {};

  // Helper function to get room state (excludes sensitive data)
  function getRoomState(room: Room) {
    return {
      students: room.students,
      waiting: room.waiting,
      isLocked: room.isLocked,
      hideNames: room.hideNames,
      teacherName: room.teacherName,
      teacherId: room.teacherId,
      attendance: room.attendance,
      assignments: room.assignments || [],
      presentations: room.presentations || [],
      teacherLines: room.teacherLines,
      license: room.license,
      settings: room.settings,
      pin: room.pin, // Send PIN to teacher only
      expiresAt: room.expiresAt,
      coTeachers: room.coTeachers
    };
  }

  io.on("connection", (socket) => {
    console.log('🔌 Client connected:', socket.id);

    socket.on("join-room", ({ roomId, name, role, pin, token }) => {
      console.log('🚪 Join room:', roomId, 'by', name, 'as', role);
      console.log('   - Socket ID:', socket.id);
      console.log('   - Room exists:', !!rooms[roomId]);
      if (rooms[roomId]) {
        console.log('   - Room teacherId:', rooms[roomId].teacherId);
        console.log('   - Room students:', Object.keys(rooms[roomId].students));
      }

      // Verify token if provided (for secure rooms)
      if (token) {
        const verified = verifyRoomToken(token);
        if (!verified || verified.roomId !== roomId) {
          socket.emit("error", "Invalid or expired room token");
          return;
        }
      }

      if (!rooms[roomId]) {
        console.log('🆕 Creating new room:', roomId);
        const license: LicenseType = 'free'; // Default license
        const licenseConfig = LICENSES[license];
        
        rooms[roomId] = {
          teacherId: null,
          students: {},
          waiting: {},
          isLocked: false,
          hideNames: false,
          attendance: {},
          startTime: null,
          expiresAt: Date.now() + (licenseConfig.maxExpiration * 1000),
          coTeachers: [],
          license,
          pin: generateRoomPIN(),
          token: generateRoomToken({
            roomId,
            teacherId: '',
            role: 'teacher',
            expiresAt: Date.now() + (licenseConfig.maxExpiration * 1000)
          }),
          settings: {
            maxStudents: getSeatLimit(license),
            duration: licenseConfig.maxExpiration,
            lobby: licenseConfig.lobby
          }
        };
      }

      const room = rooms[roomId];
      
      // Check if room is expired
      if (room.expiresAt && Date.now() > room.expiresAt) {
        socket.emit("error", "This session has expired. Please create a new one.");
        return;
      }

      // Check seat limit
      const currentStudents = Object.keys(room.students).length;
      const maxStudents = room.settings?.maxStudents || getSeatLimit(room.license || 'free');
      
      if (role === 'student' && currentStudents >= maxStudents) {
        socket.emit("error", `Room is full. Maximum ${maxStudents} students allowed.`);
        return;
      }

      // Track attendance - record join time
      if (!room.attendance[socket.id]) {
        room.attendance[socket.id] = {
          name,
          role,
          joinedAt: new Date().toISOString(),
          lastActive: new Date().toISOString(),
          status: 'present'
        };
      }

      // Co-teacher join logic
      if (role === "teacher" && room.coTeachers?.includes(socket.id)) {
        console.log('👨‍🏫 Co-teacher joining room:', roomId);
        socket.join(roomId);
        socket.emit("room-state", {
          ...getRoomState(room),
          isCoTeacher: true
        });
        return;
      }

      // Teacher rejoin logic (when teacher refreshes page)
      if (role === "teacher" && room.teacherId) {
        console.log('👨‍🏫 Teacher rejoining room:', roomId);
        room.teacherId = socket.id;
        room.teacherName = name;
        socket.join(roomId);
        socket.emit("room-state", {
          ...getRoomState(room),
          teacherName: name,
          teacherId: socket.id
        });
        io.to(roomId).emit("teacher-reconnected", { teacherId: socket.id });
        return;
      }

      // Validate PIN for students (if room has PIN and is locked)
      if (role === "student" && room.pin && room.isLocked) {
        if (!pin || pin !== room.pin) {
          console.log('⏳ Student waiting (PIN required):', name);
          room.waiting[socket.id] = { name, hasPIN: !!pin };
          socket.emit("waiting-room", { requiresPIN: true });
          if (room.teacherId) {
            io.to(room.teacherId).emit("student-waiting", { id: socket.id, name, hasPIN: !!pin });
          }
          return;
        }
      }

      if (role === "student" && room.isLocked) {
        console.log('⏳ Student waiting (room locked):', name);
        room.waiting[socket.id] = { name };
        socket.emit("waiting-room");
        if (room.teacherId) {
          io.to(room.teacherId).emit("student-waiting", { id: socket.id, name });
        }
        return;
      }

      socket.join(roomId);
      if (role === "teacher") {
        console.log('👨‍🏫 Teacher joined room:', roomId);
        room.teacherId = socket.id;
        room.teacherName = name;
        room.startTime = new Date().toISOString();

        // Generate new token and PIN for teacher
        room.token = generateRoomToken({
          roomId,
          teacherId: socket.id,
          role: 'teacher',
          expiresAt: room.expiresAt || Date.now() + 7200000
        });
        room.pin = room.pin || generateRoomPIN();

        socket.emit("room-state", getRoomState(room));
        
        // CRITICAL FIX: Notify teacher about any existing students (for reconnection)
        for (const studentId in room.students) {
          const student = room.students[studentId];
          socket.emit("student-joined", {
            id: studentId,
            name: student.name,
            lines: student.lines || [],
            joinedAt: room.attendance[studentId]?.joinedAt
          });
        }
      } else {
        console.log('🎓 Student joined room:', roomId, 'name:', name);
        room.students[socket.id] = { id: socket.id, name, lines: [], lastActive: new Date().toISOString() };
        socket.emit("room-state", getRoomState(room));

        if (room.teacherId) {
          console.log('📢 Notifying teacher about student:', name);
          console.log('   - Teacher ID:', room.teacherId);
          console.log('   - Student ID:', socket.id);
          console.log('   - Emitting student-joined event...');
          
          io.to(room.teacherId).emit("student-joined", {
            id: socket.id,
            name,
            lines: [],
            joinedAt: room.attendance[socket.id]?.joinedAt
          });
          
          console.log('   ✅ Event emitted, checking if teacher received...');

          // Send teacher's current board to the new student
          if (room.teacherLines && room.teacherLines.length > 0) {
            socket.emit('teacher-draw', room.teacherLines);
            console.log('📤 Sent teacher board to student:', name);
          }
        } else {
          console.log('⚠️ No teacher in room yet');
          console.log('   - room.teacherId is:', room.teacherId);
          console.log('   - Socket ID:', socket.id);
          console.log('   - Room students:', Object.keys(room.students));
        }
      }
    });

    socket.on("approve-student", ({ roomId, studentId }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id && rooms[roomId].waiting[studentId]) {
        const student = rooms[roomId].waiting[studentId];
        delete rooms[roomId].waiting[studentId];
        
        io.to(studentId).emit("approved");
        io.to(socket.id).emit("waiting-updated", rooms[roomId].waiting);
      }
    });

    socket.on("reject-student", ({ roomId, studentId }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id && rooms[roomId].waiting[studentId]) {
        delete rooms[roomId].waiting[studentId];
        io.to(studentId).emit("error", "Your request to join was declined.");
        io.to(socket.id).emit("waiting-updated", rooms[roomId].waiting);
      }
    });

    socket.on("remove-student", ({ roomId, studentId }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        delete rooms[roomId].students[studentId];
        io.to(studentId).emit("error", "You have been removed from the session.");
        io.to(socket.id).emit("student-left", studentId);
      }
    });

    socket.on("lock-room", ({ roomId, locked }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        rooms[roomId].isLocked = locked;
        io.to(roomId).emit("room-locked", locked);
      }
    });

    socket.on("push-board", ({ roomId, lines }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        console.log('📤 Teacher pushing board to', Object.keys(rooms[roomId].students).length, 'students');
        // Update all students' lines with the teacher's board
        for (const studentId in rooms[roomId].students) {
          rooms[roomId].students[studentId].lines = lines;
        }
        // Send to all students in the room
        io.to(roomId).emit("pushed-board", lines);
        console.log('✅ Board pushed successfully');
      } else {
        console.log('❌ Push board failed: Not teacher or room not found');
      }
    });

    socket.on("clear-all-students", ({ roomId }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        for (const studentId in rooms[roomId].students) {
          rooms[roomId].students[studentId].lines = [];
        }
        socket.to(roomId).emit("clear-board");
      }
    });

    socket.on("clear-all-boards", ({ roomId }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        Object.keys(rooms[roomId].students).forEach(id => {
          rooms[roomId].students[id].lines = [];
        });
        io.to(roomId).emit("all-boards-cleared");
      }
    });

    socket.on("spotlight", ({ roomId, studentId }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        io.to(roomId).emit("spotlight", studentId);
      }
    });

    socket.on("laser-pointer", ({ roomId, laserLine }) => {
      socket.to(roomId).emit("laser-pointer", laserLine);
    });

    socket.on("update-notes", ({ roomId, notes }) => {
      if (rooms[roomId]) {
        rooms[roomId].notes = notes;
        socket.to(roomId).emit("notes-updated", notes);
      }
    });

    socket.on("start-poll", ({ roomId, poll }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        rooms[roomId].currentPoll = { ...poll, results: {} };
        io.to(roomId).emit("poll-started", rooms[roomId].currentPoll);
      }
    });

    socket.on("vote-poll", ({ roomId, optionIndex }) => {
      if (rooms[roomId] && rooms[roomId].currentPoll) {
        const poll = rooms[roomId].currentPoll;
        poll.results[optionIndex] = (poll.results[optionIndex] || 0) + 1;
        io.to(roomId).emit("poll-updated", poll);
      }
    });

    socket.on("end-poll", ({ roomId }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        rooms[roomId].currentPoll = null;
        io.to(roomId).emit("poll-ended");
      }
    });

    socket.on("share-video", ({ roomId, url }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        rooms[roomId].externalVideoUrl = url;
        io.to(roomId).emit("video-shared", url);
      }
    });

    socket.on("set-status", ({ roomId, status }) => {
      if (rooms[roomId]) {
        if (!rooms[roomId].statuses) rooms[roomId].statuses = {};
        rooms[roomId].statuses[socket.id] = status;
        if (rooms[roomId].teacherId) {
          io.to(rooms[roomId].teacherId).emit("status-updated", { id: socket.id, status });
        }
      }
    });

    socket.on("private-message", ({ roomId, to, message }) => {
      if (rooms[roomId]) {
        const fromName = rooms[roomId].teacherId === socket.id ? "Teacher" : (rooms[roomId].students[socket.id]?.name || "Student");
        socket.to(to).emit("private-message", { from: socket.id, fromName, message });
      }
    });

    socket.on("signal", ({ roomId, to, signal }) => {
      socket.to(to).emit("signal", { from: socket.id, signal });
    });

    socket.on("ready-for-video", ({ roomId }) => {
      socket.to(roomId).emit("user-ready-for-video", { userId: socket.id });
    });

    socket.on("toggle-privacy", ({ roomId, hideNames }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        rooms[roomId].hideNames = hideNames;
        // Broadcast to ALL clients in the room (not just teacher)
        io.to(roomId).emit("privacy-updated", hideNames);
      }
    });

    socket.on("draw", ({ roomId, lines }) => {
      console.log('📥 Server received draw from:', socket.id, 'lines:', lines.length);
      
      // Update last active time for attendance
      if (rooms[roomId] && rooms[roomId].attendance[socket.id]) {
        rooms[roomId].attendance[socket.id].lastActive = new Date().toISOString();
      }

      if (rooms[roomId] && rooms[roomId].students[socket.id]) {
        console.log('✅ Student found in room, updating lines');
        rooms[roomId].students[socket.id].lines = lines;
        rooms[roomId].students[socket.id].lastActive = new Date().toISOString();
        if (rooms[roomId].teacherId) {
          console.log('📤 Broadcasting student-update to teacher:', rooms[roomId].teacherId);
          // Send live update ONLY to teacher (not to other students)
          io.to(rooms[roomId].teacherId).emit("student-update", {
            id: socket.id,
            lines,
            lastActive: rooms[roomId].students[socket.id].lastActive
          });
        } else {
          console.log('⚠️ No teacher in room yet');
        }
      } else {
        console.log('❌ Student NOT found in room students:', Object.keys(rooms[roomId]?.students || {}));
      }
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        // Store teacher's lines in room state
        rooms[roomId].teacherLines = lines;
        // Broadcast to all students in real-time
        socket.to(roomId).emit("teacher-draw", lines);
      }
    });

    // Get attendance report
    socket.on("get-attendance", ({ roomId }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        socket.emit("attendance-report", {
          attendance: rooms[roomId].attendance,
          startTime: rooms[roomId].startTime,
          studentCount: Object.keys(rooms[roomId].students).length
        });
      }
    });

    // Export attendance to CSV
    socket.on("export-attendance", ({ roomId }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        const attendance = rooms[roomId].attendance;
        const csvRows = [['Student Name', 'Role', 'Status', 'Joined At', 'Last Active']];
        
        Object.values(attendance).forEach((a: any) => {
          csvRows.push([
            a.name,
            a.role,
            a.status,
            new Date(a.joinedAt).toLocaleString(),
            new Date(a.lastActive).toLocaleString()
          ]);
        });
        
        const csv = csvRows.map(row => row.join(',')).join('\n');
        socket.emit("attendance-csv", { csv, filename: `attendance-${roomId}-${new Date().toISOString().split('T')[0]}.csv` });
      }
    });

    // Teacher requests to view specific student's board live
    socket.on("view-student-board", ({ roomId, studentId }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        const student = rooms[roomId].students[studentId];
        if (student) {
          socket.emit("student-board-live", {
            studentId,
            studentName: student.name,
            lines: student.lines,
            lastActive: student.lastActive
          });
        }
      }
    });

    // Google Meet created
    socket.on("google-meet-created", ({ roomId, meetLink }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        io.to(roomId).emit("google-meet-created", { meetLink });
        console.log(`📹 Google Meet created for room ${roomId}: ${meetLink}`);
      }
    });

    // Import Google Classroom students
    socket.on("import-google-students", ({ roomId, students }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        console.log(`👨‍🎓 Importing ${students.length} students from Google Classroom`);
        // Store imported students info in room
        if (!rooms[roomId].googleStudents) {
          rooms[roomId].googleStudents = [];
        }
        rooms[roomId].googleStudents.push(...students);
        // Notify teacher
        socket.emit("google-students-imported", { count: students.length });
      }
    });

    // Student status (hand raised, need help, away)
    socket.on("student-status", ({ roomId, status }) => {
      if (rooms[roomId]) {
        // Store student status
        if (!rooms[roomId].studentStatuses) {
          rooms[roomId].studentStatuses = {};
        }
        rooms[roomId].studentStatuses[socket.id] = status;
        
        // Notify teacher
        if (rooms[roomId].teacherId) {
          io.to(rooms[roomId].teacherId).emit("student-status-update", {
            studentId: socket.id,
            studentName: rooms[roomId].students[socket.id]?.name,
            status
          });
        }
        console.log(`👨‍🎓 Student ${status}: ${rooms[roomId].students[socket.id]?.name}`);
      }
    });

    // Emoji reaction
    socket.on("emoji-reaction", ({ roomId, emoji, studentName }) => {
      if (rooms[roomId]) {
        // Broadcast to everyone in room
        io.to(roomId).emit("emoji-reaction", {
          studentId: socket.id,
          studentName,
          emoji
        });
        console.log(`😀 Emoji reaction: ${studentName} sent ${emoji}`);
      }
    });

    // Help request
    socket.on("help-request", ({ roomId, studentName, message }) => {
      if (rooms[roomId] && rooms[roomId].teacherId) {
        // Notify teacher
        io.to(rooms[roomId].teacherId).emit("help-request", {
          studentId: socket.id,
          studentName,
          message
        });
        console.log(`🙋 Help request: ${studentName} needs help`);
      }
    });

    // Audio status
    socket.on("audio-status", ({ roomId, muted }) => {
      if (rooms[roomId]) {
        if (!rooms[roomId].audioStatus) {
          rooms[roomId].audioStatus = {};
        }
        rooms[roomId].audioStatus[socket.id] = muted;
        
        // Notify teacher if voice chat is active
        if (rooms[roomId].teacherId) {
          io.to(rooms[roomId].teacherId).emit("audio-status-update", {
            studentId: socket.id,
            muted
          });
        }
      }
    });

    // Copy teacher board
    socket.on("copy-teacher-board", ({ roomId, studentName, teacherLines }) => {
      if (rooms[roomId] && rooms[roomId].teacherId) {
        socket.emit("board-copied", {
          lines: teacherLines,
          message: 'Teacher board copied successfully!'
        });
        
        io.to(rooms[roomId].teacherId).emit("student-copied-board", {
          studentId: socket.id,
          studentName,
          timestamp: new Date().toISOString()
        });
        
        console.log(`📋 ${studentName} copied teacher's board`);
      }
    });

    // Co-teaching: Invite co-teacher
    socket.on("invite-co-teacher", ({ roomId, coTeacherEmail }) => {
      const room = rooms[roomId];
      if (room && room.teacherId === socket.id) {
        // Generate co-teacher token
        const coTeacherToken = generateRoomToken({
          roomId,
          teacherId: coTeacherEmail,
          role: 'teacher',
          expiresAt: room.expiresAt || Date.now() + 7200000
        });
        
        // In production, send email with token
        socket.emit("co-teacher-invited", {
          email: coTeacherEmail,
          token: coTeacherToken,
          roomId,
          message: `Invitation sent to ${coTeacherEmail}`
        });
        
        console.log(`👨‍🏫 Co-teacher invited: ${coTeacherEmail} to room ${roomId}`);
      }
    });

    // Co-teaching: Accept invitation
    socket.on("accept-co-teacher", ({ roomId, token }) => {
      const verified = verifyRoomToken(token);
      if (verified && verified.roomId === roomId && verified.role === 'teacher') {
        const room = rooms[roomId];
        if (room) {
          room.coTeachers = room.coTeachers || [];
          room.coTeachers.push(socket.id);
          
          socket.join(roomId);
          socket.emit("room-state", {
            ...getRoomState(room),
            isCoTeacher: true
          });
          
          if (room.teacherId && verified.teacherId) {
            io.to(room.teacherId).emit("co-teacher-joined", {
              coTeacherId: socket.id,
              email: verified.teacherId
            });

            console.log(`👨‍🏫 Co-teacher joined: ${verified.teacherId}`);
          }
        }
      }
    });

    // Edit student board (teacher feature)
    socket.on("edit-student-board", ({ roomId, studentId, lines }) => {
      const room = rooms[roomId];
      if (room && (room.teacherId === socket.id || room.coTeachers?.includes(socket.id))) {
        // Update student's lines
        if (room.students[studentId]) {
          room.students[studentId].lines = lines;
          
          // Send to student
          io.to(studentId).emit("board-edited", {
            lines,
            editedBy: room.teacherId === socket.id ? 'Teacher' : 'Co-teacher'
          });
          
          console.log(`✏️ Student board edited: ${studentId}`);
        }
      }
    });

    // Download all boards as ZIP
    socket.on("download-all-zip", ({ roomId }) => {
      const room = rooms[roomId];
      if (room && room.teacherId === socket.id) {
        // Collect all boards data
        const allBoards = {
          teacher: {
            name: room.teacherName,
            lines: room.teacherLines || []
          },
          students: Object.values(room.students).map((s: any) => ({
            name: s.name,
            lines: s.lines || [],
            objects: s.lines?.length || 0
          })),
          metadata: {
            roomId,
            createdAt: room.startTime,
            expiresAt: room.expiresAt,
            totalStudents: Object.keys(room.students).length
          }
        };
        
        // In production, generate ZIP file and send URL
        // For now, send JSON data
        socket.emit("all-boards-zip", {
          data: allBoards,
          message: 'All boards data ready for download',
          filename: `whiteboard-${roomId}-${new Date().toISOString().split('T')[0]}.json`
        });
        
        console.log(`📦 All boards prepared for download: ${roomId}`);
      }
    });

    // Extend session expiration
    socket.on("extend-session", ({ roomId, duration }) => {
      const room = rooms[roomId];
      if (room && room.teacherId === socket.id) {
        const licenseConfig = LICENSES[room.license || 'free'];
        
        // Check if license allows extension
        if (!licenseConfig.extendExpiration) {
          socket.emit("error", "Your license doesn't allow session extension");
          return;
        }
        
        // Extend by duration (in seconds), max allowed by license
        const newExpiration = Math.min(
          (room.expiresAt || Date.now()) + (duration * 1000),
          Date.now() + (licenseConfig.maxExpiration * 1000)
        );
        
        room.expiresAt = newExpiration;
        
        io.to(roomId).emit("session-extended", {
          expiresAt: newExpiration,
          message: `Session extended by ${duration} seconds`
        });
        
        console.log(`⏰ Session extended: ${roomId} by ${duration}s`);
      }
    });

    // Library - Board saved
    socket.on("library-board-saved", ({ roomId, templateId, templateName }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        console.log(`📚 Teacher saved whiteboard: ${templateName}`);
        // Could broadcast to other teachers in co-teaching scenarios
      }
    });

    // Library - Board loaded
    socket.on("library-board-load", ({ roomId, templateId, templateName, lines }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        // Load template to teacher's board
        rooms[roomId].teacherLines = lines;
        // Broadcast to all students
        io.to(roomId).emit("teacher-draw", lines);
        console.log(`📥 Teacher loaded whiteboard: ${templateName}`);
      }
    });

    socket.on("clear-board", ({ roomId }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        socket.to(roomId).emit("clear-board");
      }
    });

    socket.on("feedback", ({ roomId, studentId, feedback }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        io.to(studentId).emit("feedback", feedback);
      }
    });

    // Assignment system handlers
    socket.on("create-assignment", ({ roomId, assignment }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        if (!rooms[roomId].assignments) {
          rooms[roomId].assignments = [];
        }
        rooms[roomId].assignments.push(assignment);
        io.to(roomId).emit("assignment-created", assignment);
        console.log(`📚 Assignment created: ${assignment.title}`);
      }
    });

    // Get assignments list - FIXED event name
    socket.on("get-assignments", ({ roomId }) => {
      if (rooms[roomId]) {
        const assignments = rooms[roomId].assignments || [];
        socket.emit("assignments-data", { assignments });
      }
    });

    // Submit assignment
    socket.on("submit-assignment", ({ roomId, assignmentId, studentId, studentName, boardSnapshot, submissionTime }) => {
      if (rooms[roomId]) {
        const assignment = rooms[roomId].assignments?.find(a => a.id === assignmentId);
        if (assignment) {
          if (!assignment.submissions) {
            assignment.submissions = {};
          }
          assignment.submissions[studentId] = {
            boardSnapshot,
            submissionTime,
            studentName
          };
          
          // Notify teacher
          if (rooms[roomId].teacherId) {
            io.to(rooms[roomId].teacherId).emit("assignment-submitted", {
              assignmentId,
              studentId,
              studentName
            });
          }
          
          console.log(`📝 Assignment submitted by ${studentName}`);
        }
      }
    });

    // Public chat handler
    socket.on("public-message", ({ roomId, message }) => {
      if (rooms[roomId]) {
        io.to(roomId).emit("public-message", { message });
        console.log(`💬 Public message in ${roomId}: ${message.from}`);
      }
    });

    // Presentation upload handler
    socket.on("upload-presentation", ({ roomId, presentation }) => {
      if (rooms[roomId]) {
        if (!rooms[roomId].presentations) {
          rooms[roomId].presentations = [];
        }
        rooms[roomId].presentations.push(presentation);
        io.to(roomId).emit("presentation-uploaded", { presentation });
        console.log(`📊 Presentation uploaded: ${presentation.name}`);
      }
    });

    socket.on("submit-assignment", ({ roomId, submission }) => {
      if (rooms[roomId]) {
        const assignment = rooms[roomId].assignments?.find(a => a.id === submission.assignmentId);
        if (assignment) {
          // Store submission
          if (!assignment.submissions) {
            assignment.submissions = {};
          }
          assignment.submissions[submission.studentId] = submission;
          
          // Notify teacher
          if (rooms[roomId].teacherId) {
            io.to(rooms[roomId].teacherId).emit("assignment-submitted", {
              assignmentId: submission.assignmentId,
              studentId: submission.studentId,
              studentName: submission.studentName,
              submittedAt: submission.submittedAt
            });
          }
          console.log(`📝 Assignment submitted by ${submission.studentName}`);
        }
      }
    });

    socket.on("grade-submission", ({ roomId, submissionId, assignmentId, grade, feedback }) => {
      if (rooms[roomId] && rooms[roomId].teacherId === socket.id) {
        const assignment = rooms[roomId].assignments?.find(a => a.id === assignmentId);
        if (assignment && assignment.submissions?.[submissionId]) {
          // Update submission with grade
          assignment.submissions[submissionId].grade = grade;
          assignment.submissions[submissionId].feedback = feedback;
          
          // Notify student
          io.to(roomId).emit("assignment-graded", {
            assignmentId,
            submissionId,
            grade,
            feedback
          });
          console.log(`📊 Assignment graded: ${grade}`);
        }
      }
    });

    socket.on("disconnect", () => {
      for (const roomId in rooms) {
        if (rooms[roomId].teacherId === socket.id) rooms[roomId].teacherId = null;
        if (rooms[roomId].students[socket.id]) {
          delete rooms[roomId].students[socket.id];
          if (rooms[roomId].teacherId) io.to(rooms[roomId].teacherId).emit("student-left", socket.id);
        }
        if (!rooms[roomId].teacherId && Object.keys(rooms[roomId].students).length === 0) delete rooms[roomId];
      }
    });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
      base: "/",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback - serve index.html for all non-API routes
    app.get("*", (req, res, next) => {
      // Skip API/static routes
      if (req.path.startsWith("/api") || req.path.includes(".")) {
        return next();
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // Error handling
  httpServer.on('error', (err) => {
    console.error('❌ Server error:', err);
  });

  process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err);
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  });
}

startServer();
