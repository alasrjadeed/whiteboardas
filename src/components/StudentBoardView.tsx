import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Maximize2, Minimize2, ZoomIn, ZoomOut, Eye, EyeOff,
  Download, Save, Undo, Redo, Trash2, Home, BookOpen,
  CheckCircle, AlertCircle, Hand, Smile, Frown, Meh,
  Send, X, Plus, Minus, RotateCcw, Copy, ClipboardCheck
} from 'lucide-react';
import { cn } from '../lib/utils';

interface StudentBoardViewProps {
  roomId: string;
  studentName: string;
  socket: any;
  isTeacherBoardVisible?: boolean;
  darkMode?: boolean;
  teacherLines?: any[];
  onCopyTeacherBoard?: () => void;
}

export const StudentBoardView: React.FC<StudentBoardViewProps> = ({
  roomId,
  studentName,
  socket,
  isTeacherBoardVisible = false,
  darkMode = false,
  teacherLines = [],
  onCopyTeacherBoard
}) => {
  const [zoom, setZoom] = useState(100);
  const [showTeacherBoard, setShowTeacherBoard] = useState(isTeacherBoardVisible);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [status, setStatus] = useState<'ready' | 'need-help' | 'away'>('ready');
  const [handRaised, setHandRaised] = useState(false);
  const [copiedTeacherBoard, setCopiedTeacherBoard] = useState(false);

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch(err => {
        console.log('Fullscreen error:', err);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  // Zoom controls
  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 50));
  };

  const handleResetZoom = () => {
    setZoom(100);
  };

  // Copy teacher board to student's board
  const handleCopyTeacherBoard = () => {
    if (teacherLines && teacherLines.length > 0) {
      if (onCopyTeacherBoard) {
        onCopyTeacherBoard();
      }
      if (socket) {
        socket.emit('copy-teacher-board', {
          roomId,
          studentName,
          teacherLines
        });
      }
      setCopiedTeacherBoard(true);
      setTimeout(() => setCopiedTeacherBoard(false), 3000);
      alert('✅ Teacher board copied to your whiteboard!');
    } else {
      alert('⚠️ Teacher board is empty. Nothing to copy.');
    }
  };

  // Toggle teacher board view
  const toggleTeacherBoard = () => {
    setShowTeacherBoard(!showTeacherBoard);
    if (socket) {
      socket.emit('toggle-teacher-board', {
        roomId,
        visible: !showTeacherBoard
      });
    }
  };

  // Set student status
  const handleSetStatus = (newStatus: 'ready' | 'need-help' | 'away') => {
    setStatus(newStatus);
    if (socket) {
      socket.emit('student-status', {
        roomId,
        status: newStatus,
        studentName
      });
    }
  };

  // Toggle hand raise
  const toggleHandRaise = () => {
    setHandRaised(!handRaised);
    if (socket) {
      socket.emit('student-status', {
        roomId,
        status: !handRaised ? 'hand-raised' : 'ready',
        studentName
      });
    }
  };

  // Save current board
  const handleSaveBoard = () => {
    alert('Saving your whiteboard... (Feature coming soon)');
  };

  // Download board as image
  const handleDownload = () => {
    alert('Downloading your work... (Feature coming soon)');
  };

  // Clear board
  const handleClear = () => {
    if (window.confirm('Clear your whiteboard?')) {
      if (socket) {
        socket.emit('clear-board', { roomId });
      }
    }
  };

  return (
    <div className={cn(
      "h-full w-full flex flex-col",
      darkMode ? "bg-stone-900" : "bg-white"
    )}>
      {/* Student Board Header */}
      <div className={cn(
        "flex items-center justify-between px-4 py-3 border-b",
        darkMode ? "bg-stone-800 border-white/10" : "bg-gray-50 border-gray-200"
      )}>
        {/* Left: Status & Name */}
        <div className="flex items-center gap-3">
          <div className={cn(
            "px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2",
            status === 'ready'
              ? "bg-emerald-100 text-emerald-700"
              : status === 'need-help'
                ? "bg-red-100 text-red-700 animate-pulse"
                : "bg-gray-100 text-gray-700"
          )}>
            {status === 'ready' ? (
              <CheckCircle size={14} />
            ) : status === 'need-help' ? (
              <AlertCircle size={14} />
            ) : (
              <Meh size={14} />
            )}
            {status === 'ready' ? 'Ready' : status === 'need-help' ? 'Need Help' : 'Away'}
          </div>
          <span className={cn(
            "text-sm font-medium",
            darkMode ? "text-white" : "text-gray-700"
          )}>
            {studentName}
          </span>
          {handRaised && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 px-2 py-1 bg-amber-500 text-white rounded-full text-xs font-bold"
            >
              <Hand size={12} className="animate-bounce" />
              Hand Raised
            </motion.div>
          )}
        </div>

        {/* Center: View Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTeacherBoard}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors",
              showTeacherBoard
                ? "bg-emerald-500 text-white"
                : darkMode
                  ? "bg-white/10 text-white hover:bg-white/20"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            )}
            title="Toggle teacher board view"
          >
            <Eye size={14} />
            {showTeacherBoard ? 'Teacher Board' : 'My Board'}
          </button>
          {showTeacherBoard && (
            <button
              onClick={handleCopyTeacherBoard}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors",
                copiedTeacherBoard
                  ? "bg-emerald-600 text-white"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              )}
              title="Copy teacher board to your whiteboard"
            >
              {copiedTeacherBoard ? (
                <>
                  <ClipboardCheck size={14} />
                  Copied!
                </>
              ) : (
                <>
                  <Copy size={14} />
                  Copy Teacher
                </>
              )}
            </button>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Zoom Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleZoomOut}
              className={cn(
                "p-2 rounded-lg transition-colors",
                darkMode ? "hover:bg-white/10 text-white" : "hover:bg-gray-200 text-gray-700"
              )}
              title="Zoom out"
            >
              <Minus size={16} />
            </button>
            <span className={cn(
              "px-2 text-sm font-bold min-w-[3rem] text-center",
              darkMode ? "text-white" : "text-gray-700"
            )}>
              {zoom}%
            </span>
            <button
              onClick={handleZoomIn}
              className={cn(
                "p-2 rounded-lg transition-colors",
                darkMode ? "hover:bg-white/10 text-white" : "hover:bg-gray-200 text-gray-700"
              )}
              title="Zoom in"
            >
              <Plus size={16} />
            </button>
            <button
              onClick={handleResetZoom}
              className={cn(
                "p-2 rounded-lg transition-colors",
                darkMode ? "hover:bg-white/10 text-white" : "hover:bg-gray-200 text-gray-700"
              )}
              title="Reset zoom"
            >
              <RotateCcw size={16} />
            </button>
          </div>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className={cn(
              "p-2 rounded-lg transition-colors",
              darkMode ? "hover:bg-white/10 text-white" : "hover:bg-gray-200 text-gray-700"
            )}
            title="Toggle fullscreen"
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>

          {/* Save */}
          <button
            onClick={handleSaveBoard}
            className={cn(
              "p-2 rounded-lg transition-colors",
              darkMode ? "hover:bg-white/10 text-white" : "hover:bg-gray-200 text-gray-700"
            )}
            title="Save your work"
          >
            <Save size={16} />
          </button>

          {/* Download */}
          <button
            onClick={handleDownload}
            className={cn(
              "p-2 rounded-lg transition-colors",
              darkMode ? "hover:bg-white/10 text-white" : "hover:bg-gray-200 text-gray-700"
            )}
            title="Download as image"
          >
            <Download size={16} />
          </button>

          {/* Clear */}
          <button
            onClick={handleClear}
            className={cn(
              "p-2 rounded-lg transition-colors",
              darkMode ? "hover:bg-red-500/20 text-red-400" : "hover:bg-red-100 text-red-700"
            )}
            title="Clear board"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Board Content Area */}
      <div
        className="flex-1 overflow-auto relative p-4"
        style={{
          transform: `scale(${zoom / 100})`,
          transformOrigin: 'top left'
        }}
      >
        {/* Whiteboard Canvas with Actual Content */}
        <div className={cn(
          "w-full h-full min-h-[600px] rounded-2xl border-2 shadow-lg",
          darkMode ? "bg-stone-800 border-white/10" : "bg-white border-gray-200"
        )}>
          {showTeacherBoard && teacherLines && teacherLines.length > 0 ? (
            // Render teacher's board content
            <div className="w-full h-full relative">
              {/* Simple rendering of teacher's lines */}
              <svg className="w-full h-full" style={{ pointerEvents: 'none' }}>
                {teacherLines.map((line: any, index: number) => {
                  if (line.type === 'line' || !line.type || line.tool === 'pen' || line.tool === 'pencil') {
                    const points = line.points || [];
                    if (points.length >= 4) {
                      return (
                        <polyline
                          key={index}
                          points={points.map((p: number, i: number) => i % 2 === 0 ? `${p},${points[i + 1]}` : '').filter(Boolean).join(' ')}
                          stroke={line.color || '#000000'}
                          strokeWidth={line.strokeWidth || 2}
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      );
                    }
                  } else if (line.tool === 'rect' || line.type === 'rect') {
                    const points = line.points || [];
                    return (
                      <rect
                        key={index}
                        x={points[0]}
                        y={points[1]}
                        width={points[2] - points[0]}
                        height={points[3] - points[1]}
                        stroke={line.color || '#000000'}
                        strokeWidth={line.strokeWidth || 2}
                        fill="none"
                      />
                    );
                  } else if (line.tool === 'circle' || line.type === 'circle') {
                    const points = line.points || [];
                    const radius = Math.sqrt(Math.pow(points[2] - points[0], 2) + Math.pow(points[3] - points[1], 2));
                    return (
                      <circle
                        key={index}
                        cx={points[0]}
                        cy={points[1]}
                        r={radius}
                        stroke={line.color || '#000000'}
                        strokeWidth={line.strokeWidth || 2}
                        fill="none"
                      />
                    );
                  }
                  return null;
                })}
              </svg>
              <div className="absolute top-4 left-4">
                <div className={cn(
                  "px-4 py-2 rounded-lg font-bold",
                  darkMode ? "bg-emerald-500/20 text-emerald-400" : "bg-emerald-100 text-emerald-700"
                )}>
                  👨‍🏫 Teacher's Board - {teacherLines.length} elements
                </div>
              </div>
            </div>
          ) : (
            // Empty state
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center">
                <BookOpen size={64} className={cn(
                  "mx-auto mb-4",
                  darkMode ? "text-white/20" : "text-gray-300"
                )} />
                <p className={cn(
                  "text-lg font-medium",
                  darkMode ? "text-white/40" : "text-gray-400"
                )}>
                  {showTeacherBoard
                    ? "Teacher's Board (Empty)"
                    : "Your Whiteboard"}
                </p>
                <p className={cn(
                  "text-sm mt-2",
                  darkMode ? "text-white/30" : "text-gray-300"
                )}>
                  {showTeacherBoard
                    ? "Teacher hasn't drawn anything yet."
                    : "Start drawing on your whiteboard!"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Status Bar (Bottom) */}
      <div className={cn(
        "flex items-center justify-between px-4 py-2 border-t text-xs",
        darkMode ? "bg-stone-800 border-white/10 text-white/60" : "bg-gray-50 border-gray-200 text-gray-500"
      )}>
        <div className="flex items-center gap-4">
          <button
            onClick={() => handleSetStatus('ready')}
            className={cn(
              "flex items-center gap-1 hover:opacity-75 transition-opacity",
              status === 'ready' ? "text-emerald-600 font-bold" : ""
            )}
          >
            <CheckCircle size={12} />
            Ready
          </button>
          <button
            onClick={() => handleSetStatus('need-help')}
            className={cn(
              "flex items-center gap-1 hover:opacity-75 transition-opacity",
              status === 'need-help' ? "text-red-600 font-bold" : ""
            )}
          >
            <AlertCircle size={12} />
            Need Help
          </button>
          <button
            onClick={() => handleSetStatus('away')}
            className={cn(
              "flex items-center gap-1 hover:opacity-75 transition-opacity",
              status === 'away' ? "text-gray-600 font-bold" : ""
            )}
          >
            <Meh size={12} />
            Away
          </button>
          <button
            onClick={toggleHandRaise}
            className={cn(
              "flex items-center gap-1 hover:opacity-75 transition-opacity",
              handRaised ? "text-amber-600 font-bold" : ""
            )}
          >
            <Hand size={12} />
            Raise Hand
          </button>
        </div>
        <div className="text-xs opacity-50">
          Room: {roomId}
        </div>
      </div>
    </div>
  );
};
