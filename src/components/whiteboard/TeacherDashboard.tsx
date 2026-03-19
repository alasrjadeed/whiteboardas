import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StudentWhiteboard } from './StudentWhiteboard';
import { X, Menu, Maximize2, Save, Trash2, Copy, UserX, ThumbsUp, ThumbsDown, MessageSquare, Wifi, Users, Clock, Activity } from 'lucide-react';
import { cn } from '../../lib/utils';

interface StudentBoard {
  id: string;
  name: string;
  lines: any[];
  lastActive: Date;
  status: 'active' | 'idle' | 'offline';
}

interface TeacherDashboardProps {
  roomId: string;
  socket: any;
  students: StudentBoard[];
  darkMode?: boolean;
  onAddWhiteboardPage?: () => void;
  onShareRoomLink?: () => void;
  onStartLiveQuiz?: () => void;
  onStartDrawGuess?: () => void;
  onSpinWheelQuestion?: () => void;
  onShowRewards?: () => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  roomId,
  socket,
  students,
  darkMode = false,
  onAddWhiteboardPage,
  onShareRoomLink,
  onStartLiveQuiz,
  onStartDrawGuess,
  onSpinWheelQuestion,
  onShowRewards
}) => {
  const [expandedStudent, setExpandedStudent] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [viewMenuFocusIndex, setViewMenuFocusIndex] = useState<number>(0);

  const activeStudents = students.filter(s => s.status === 'active').length;
  const totalStudents = students.length;

  const handleSaveStudentBoard = (studentId: string) => {
    console.log('Saving board for student:', studentId);
  };

  const handleClearStudentBoard = (studentId: string) => {
    console.log('Clearing board for student:', studentId);
  };

  const handleCopyStudentWork = (studentId: string) => {
    console.log('Copying work from student:', studentId);
  };

  const handleRemoveStudent = (studentId: string) => {
    console.log('Removing student:', studentId);
  };

  const handleGiveFeedback = (studentId: string, type: 'positive' | 'negative' | 'comment') => {
    console.log('Giving feedback to student:', studentId, type);
  };

  const expandedStudentData = students.find(s => s.id === expandedStudent);

  return (
    <div className="space-y-6">
      
      {/* ================= CLASSROOM OVERVIEW ================= */}
      <div className={cn(
        "rounded-2xl border-2 p-6 transition-all",
        "bg-gradient-to-r from-red-50 via-orange-50 to-yellow-50",
        "border-red-200 shadow-lg"
      )}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* LIVE Indicator */}
            <div className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-full animate-pulse">
              <Wifi size={18} className="animate-pulse" />
              <span className="text-sm font-bold tracking-wider">LIVE</span>
            </div>
            
            {/* Room Info */}
            <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl border border-red-100">
              <Activity className="text-red-500" size={20} />
              <div>
                <p className="text-xs text-gray-500 font-semibold uppercase">Room Code</p>
                <p className="text-lg font-bold text-gray-900 tracking-widest">{roomId}</p>
              </div>
            </div>
          </div>

          {/* Real-time Stats */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-100 rounded-xl">
              <Users className="text-emerald-600" size={18} />
              <div>
                <p className="text-xs text-emerald-700 font-semibold">Active</p>
                <p className="text-lg font-bold text-emerald-700">{activeStudents}/{totalStudents}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-xl">
              <Clock className="text-blue-600" size={18} />
              <div>
                <p className="text-xs text-blue-700 font-semibold">Real-time</p>
                <p className="text-sm font-bold text-blue-700">Monitoring</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= TEACHER ACTIONS ================= */}
      <div className={cn(
        "rounded-2xl border-2 p-4",
        darkMode ? "bg-stone-800 border-white/10" : "bg-white border-gray-200 shadow-md"
      )}>
        <div className="flex items-center gap-2 mb-3">
          <Menu size={18} className={cn(darkMode ? "text-gray-400" : "text-gray-500")} />
          <span className={cn("text-sm font-bold uppercase tracking-wider", darkMode ? "text-gray-400" : "text-gray-500")}>
            Teacher Actions
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={onAddWhiteboardPage || (() => { socket.emit('add-whiteboard-page', { roomId }); alert('New page added'); })} 
            className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition flex items-center gap-2"
          >
            <Save size={14} /> Add Page
          </button>
          <button 
            onClick={onShareRoomLink || (() => { const url = `${window.location.origin}/?room=${roomId}`; navigator.clipboard.writeText(url); alert('Link copied'); })} 
            className="px-4 py-2 rounded-lg bg-cyan-600 text-white text-xs font-bold hover:bg-cyan-700 transition flex items-center gap-2"
          >
            <Copy size={14} /> Share Link
          </button>
          <button 
            onClick={onStartLiveQuiz || (() => { socket.emit('start-poll', { roomId, poll: { question: 'Quick quiz: 2+2=?', options: ['3','4','5'] } }); alert('Live quiz started'); })} 
            className="px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 transition flex items-center gap-2"
          >
            <Activity size={14} /> Live Quiz
          </button>
          <button 
            onClick={onStartDrawGuess || (() => { socket.emit('teacher-draw-guess', { roomId }); alert('Draw & guess started'); })} 
            className="px-4 py-2 rounded-lg bg-orange-600 text-white text-xs font-bold hover:bg-orange-700 transition flex items-center gap-2"
          >
            <Maximize2 size={14} /> Draw & Guess
          </button>
          <button 
            onClick={onSpinWheelQuestion || (() => { const questions = ['What is the capital of Italy?','Name one mammal that lays eggs','What color do blue and yellow make?']; const q = questions[Math.floor(Math.random() * questions.length)]; alert(`Spin question: ${q}`);})} 
            className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 transition flex items-center gap-2"
          >
            <Clock size={14} /> Spin Question
          </button>
          <button 
            onClick={onShowRewards || (() => { alert('Rewards panel opened'); })} 
            className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-bold hover:bg-sky-700 transition flex items-center gap-2"
          >
            <ThumbsUp size={14} /> Rewards
          </button>
        </div>
      </div>

      {/* ================= QUICK ACTIONS TOOLBAR ================= */}
      <div className={cn(
        "rounded-2xl border-2 p-4",
        darkMode ? "bg-stone-800/50 border-white/10" : "bg-white border-gray-200 shadow-md"
      )}>
        <div className="flex items-center gap-2 mb-3">
          <Activity size={18} className={cn(darkMode ? "text-gray-400" : "text-gray-500")} />
          <span className={cn("text-sm font-bold uppercase tracking-wider", darkMode ? "text-gray-400" : "text-gray-500")}>
            Quick Actions
          </span>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition",
                viewMode === 'grid' 
                  ? "bg-blue-600 text-white" 
                  : (darkMode ? "bg-stone-700 text-gray-300" : "bg-gray-100 text-gray-700")
              )}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition",
                viewMode === 'list' 
                  ? "bg-blue-600 text-white" 
                  : (darkMode ? "bg-stone-700 text-gray-300" : "bg-gray-100 text-gray-700")
              )}
            >
              List
            </button>
          </div>

          <div className={cn("w-px h-6", darkMode ? "bg-white/10" : "bg-gray-200")} />

          {/* Student Actions */}
          <button className={cn("px-3 py-1.5 rounded-lg text-xs font-bold transition", darkMode ? "hover:bg-white/10" : "hover:bg-gray-100")}>
            Select All
          </button>
          <button className={cn("px-3 py-1.5 rounded-lg text-xs font-bold transition", darkMode ? "hover:bg-white/10" : "hover:bg-gray-100")}>
            Clear All
          </button>
          <button className={cn("px-3 py-1.5 rounded-lg text-xs font-bold transition", darkMode ? "hover:bg-white/10" : "hover:bg-gray-100")}>
            Push All
          </button>

          <div className={cn("w-px h-6", darkMode ? "bg-white/10" : "bg-gray-200")} />

          {/* Export/Import */}
          <button className={cn("px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1", darkMode ? "hover:bg-white/10" : "hover:bg-gray-100")}>
            <Save size={14} /> Export
          </button>
          <button className={cn("px-3 py-1.5 rounded-lg text-xs font-bold transition", darkMode ? "hover:bg-white/10" : "hover:bg-gray-100")}>
            Import
          </button>
        </div>
      </div>

      {/* ================= STUDENT BOARDS ================= */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {students.map((student) => (
            <motion.div
              key={student.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {student.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{student.name}</p>
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        student.status === 'active' ? "bg-emerald-500 animate-pulse" :
                        student.status === 'idle' ? "bg-amber-500" : "bg-gray-400"
                      )} />
                      <span className="text-xs text-gray-500 capitalize">{student.status}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setExpandedStudent(student.id)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Expand"
                >
                  <Maximize2 size={16} />
                </button>
              </div>

              <div className="aspect-video bg-gray-50 relative overflow-hidden">
                {student.lines.length === 0 ? (
                  <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                    No content yet
                  </div>
                ) : (
                  <div className="p-2">
                    <div className="text-xs text-gray-600">
                      {student.lines.length} elements
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1 px-4 py-2 border-t border-gray-100 bg-gray-50">
                <button
                  onClick={() => handleGiveFeedback(student.id, 'positive')}
                  className="flex-1 p-2 hover:bg-emerald-50 rounded-lg transition-colors text-emerald-600"
                  title="Thumbs Up"
                >
                  <ThumbsUp size={16} />
                </button>
                <button
                  onClick={() => handleGiveFeedback(student.id, 'negative')}
                  className="flex-1 p-2 hover:bg-red-50 rounded-lg transition-colors text-red-600"
                  title="Needs Help"
                >
                  <ThumbsDown size={16} />
                </button>
                <button
                  onClick={() => handleGiveFeedback(student.id, 'comment')}
                  className="flex-1 p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-600"
                  title="Add Comment"
                >
                  <MessageSquare size={16} />
                </button>
                <button
                  onClick={() => handleSaveStudentBoard(student.id)}
                  className="flex-1 p-2 hover:bg-purple-50 rounded-lg transition-colors text-purple-600"
                  title="Save Board"
                >
                  <Save size={16} />
                </button>
              </div>

              <div className="flex items-center gap-1 px-4 py-2 border-t border-gray-100 bg-white">
                <button
                  onClick={() => handleCopyStudentWork(student.id)}
                  className="flex-1 p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600 text-xs"
                  title="Copy Work"
                >
                  Copy
                </button>
                <button
                  onClick={() => handleClearStudentBoard(student.id)}
                  className="flex-1 p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600 text-xs"
                  title="Clear Board"
                >
                  Clear
                </button>
                <button
                  onClick={() => handleRemoveStudent(student.id)}
                  className="flex-1 p-2 hover:bg-red-50 rounded-lg transition-colors text-red-600 text-xs"
                  title="Remove Student"
                >
                  <UserX size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {viewMode === 'list' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Elements</th>
                <th className="px-6 py-4">Last Active</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {student.name[0]}
                      </div>
                      <span className="font-semibold text-gray-900">{student.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        student.status === 'active' ? "bg-emerald-500 animate-pulse" :
                        student.status === 'idle' ? "bg-amber-500" : "bg-gray-400"
                      )} />
                      <span className="text-sm text-gray-600 capitalize">{student.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{student.lines.length} elements</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">
                      {student.lastActive.toLocaleTimeString()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setExpandedStudent(student.id)}
                        className="p-2 hover:bg-emerald-50 rounded-lg transition-colors text-emerald-600"
                        title="View Board"
                      >
                        <Maximize2 size={16} />
                      </button>
                      <button
                        onClick={() => handleRemoveStudent(student.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-600"
                        title="Remove"
                      >
                        <UserX size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {expandedStudentData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setExpandedStudent(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <StudentWhiteboard
                roomId={roomId}
                studentId={expandedStudentData.id}
                studentName={expandedStudentData.name}
                socket={socket}
                isTeacherView={true}
                isExpanded={true}
                onClose={() => setExpandedStudent(null)}
                initialLines={expandedStudentData.lines}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
