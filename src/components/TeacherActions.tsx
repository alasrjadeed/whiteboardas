import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, UserPlus, Link, Copy, Clock, Lock, Unlock, 
  Eye, EyeOff, Send, Share2, Download, Settings,
  X, Check, AlertTriangle, Video, Monitor,
  Lightbulb, Star, Pencil, Menu
} from 'lucide-react';
import { cn } from '../lib/utils';

interface TeacherActionsProps {
  roomId: string;
  socket: any;
  isLocked: boolean;
  hideNames: boolean;
  expiresAt?: number;
  pin?: string;
  students: Record<string, any>;
  waiting: Record<string, any>;
  darkMode?: boolean;
  onLockChange: (locked: boolean) => void;
  onHideNamesChange: (hidden: boolean) => void;
  onPushBoard: () => void;
  onAddWhiteboardPage: () => void;
  onShareRoomLink: () => void;
  onStartLiveQuiz: () => void;
  onStartDrawGuess: () => void;
  onSpinWheelQuestion: () => void;
  onShowRewardsPanel: () => void;
}

export const TeacherActions: React.FC<TeacherActionsProps> = ({
  roomId,
  socket,
  isLocked,
  hideNames,
  expiresAt,
  pin,
  students,
  waiting,
  darkMode = false,
  onLockChange,
  onHideNamesChange,
  onPushBoard,
  onAddWhiteboardPage,
  onShareRoomLink,
  onStartLiveQuiz,
  onStartDrawGuess,
  onSpinWheelQuestion,
  onShowRewardsPanel
}) => {
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showLinksModal, setShowLinksModal] = useState(false);
  const [coTeacherEmail, setCoTeacherEmail] = useState('');
  const [timeRemaining, setTimeRemaining] = useState<number>(0);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [viewMenuFocusIndex, setViewMenuFocusIndex] = useState(0);

  // Calculate time remaining
  React.useEffect(() => {
    if (!expiresAt) return;
    
    const interval = setInterval(() => {
      const remaining = Math.max(0, expiresAt - Date.now());
      setTimeRemaining(remaining);
      
      if (remaining < 300000) { // 5 minutes warning
        // Could show warning here
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [expiresAt]);

  // Format time remaining
  const formatTimeRemaining = () => {
    const hours = Math.floor(timeRemaining / (1000 * 60 * 60));
    const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    }
    return `${minutes}m ${seconds}s`;
  };

  // Copy to clipboard
  const copyToClipboard = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert(`✅ ${message} copied to clipboard!`);
    } catch (err) {
      alert('Failed to copy');
    }
  };

  const actionButtonClass = (extra: string) => cn(
    "rounded-lg transition-all hover:scale-105 text-xs",
    viewMode === 'list' ? 'py-1 px-2.5 flex items-center justify-start gap-1.5' : 'p-1.5 flex flex-col items-center gap-0.5',
    extra,
  );

  // Generate student join link
  const getStudentJoinLink = () => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/join-session?roomId=${roomId}`;
  };

  // Generate co-teacher invite link
  const getCoTeacherLink = () => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/join-session?roomId=${roomId}&role=teacher&pin=${pin}`;
  };

  // Invite co-teacher
  const handleInviteCoTeacher = () => {
    if (!coTeacherEmail.trim()) {
      alert('Please enter co-teacher email');
      return;
    }
    
    socket.emit('invite-co-teacher', {
      roomId,
      coTeacherEmail
    });
    
    setShowInviteModal(false);
    setCoTeacherEmail('');
    alert(`✅ Invitation sent to ${coTeacherEmail}`);
  };

  // Toggle lobby
  const handleToggleLobby = () => {
    onLockChange(!isLocked);
    socket.emit('lock-room', { roomId, locked: !isLocked });
  };

  // Push teacher board to all students
  const handlePushBoard = () => {
    onPushBoard();
    socket.emit('push-board', { roomId });
    alert('✅ Your whiteboard pushed to all students!');
  };

  // Extend session
  const handleExtendSession = () => {
    const minutes = prompt('Extend session by how many minutes?', '60');
    if (minutes) {
      const seconds = parseInt(minutes) * 60;
      socket.emit('extend-session', { roomId, duration: seconds });
      alert(`✅ Session extended by ${minutes} minutes!`);
    }
  };

  return (
    <>
      {/* Teacher Actions Bar */}
      <div className={cn(
        "w-full p-4 rounded-2xl border-2 shadow-lg",
        darkMode 
          ? "bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-purple-500/30" 
          : "bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200"
      )}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={cn(
              "p-1.5 rounded-xl",
              darkMode ? "bg-purple-500/20" : "bg-purple-500"
            )}>
              <Settings className={cn(
                "w-4 h-4",
                darkMode ? "text-purple-400" : "text-white"
              )} />
            </div>
            <div>
              <h3 className={cn(
                "text-base font-bold",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                Teacher Actions
              </h3>
              <p className={cn(
                "text-[10px]",
                darkMode ? "text-white/60" : "text-gray-500"
              )}>
                Room: {roomId} {pin && `• PIN: ${pin}`}
              </p>
            </div>
          </div>

          {/* Session Timer + View Mode Menu */}
          <div className="flex items-center gap-1.5">
            {expiresAt && (
              <div className={cn(
                "px-2.5 py-1.5 rounded-xl flex items-center gap-1",
                timeRemaining < 300000 // 5 min warning
                  ? "bg-red-500 text-white animate-pulse"
                  : darkMode ? "bg-blue-500/20 text-blue-400" : "bg-blue-100 text-blue-700"
              )}>
                <Clock size={12} />
                <span className="text-xs font-bold">
                  {formatTimeRemaining()}
                </span>
                <button
                  onClick={handleExtendSession}
                  className="ml-0.5 p-0.5 hover:bg-white/20 rounded transition-colors"
                  title="Extend session"
                >
                  <Share2 size={10} />
                </button>
              </div>
            )}

            <div className="relative">
              <button
                onClick={() => {
                  setViewMenuOpen(o => !o);
                  if (!viewMenuOpen) setViewMenuFocusIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setViewMenuOpen(o => !o);
                    if (!viewMenuOpen) setViewMenuFocusIndex(0);
                  }
                }}
                className="px-2 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                aria-label="View mode menu"
                aria-haspopup="true"
                aria-expanded={viewMenuOpen}
                title="Change layout view"
              >
                <Menu size={14} />
              </button>

              <AnimatePresence>
                {viewMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-40 rounded-xl bg-white border border-gray-200 shadow-lg z-20"
                    role="menu"
                    tabIndex={-1}
                    onKeyDown={(e) => {
                      const modes = ['grid', 'list'];
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setViewMenuFocusIndex(prev => (prev + 1) % modes.length);
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setViewMenuFocusIndex(prev => (prev - 1 + modes.length) % modes.length);
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        setViewMenuOpen(false);
                      } else if (e.key === 'Enter') {
                        e.preventDefault();
                        const mode = modes[viewMenuFocusIndex] as 'grid' | 'list';
                        setViewMode(mode);
                        setViewMenuOpen(false);
                      }
                    }}
                  >
                    {['grid', 'list'].map((mode, index) => (
                      <button
                        key={mode}
                        role="menuitem"
                        onClick={() => {
                          setViewMode(mode as 'grid' | 'list');
                          setViewMenuOpen(false);
                        }}
                        onMouseEnter={() => setViewMenuFocusIndex(index)}
                        className={cn(
                          "w-full text-left px-4 py-2 text-sm font-semibold transition-colors",
                          viewMode === mode ? 'bg-gray-100' : 'hover:bg-gray-50',
                          viewMenuFocusIndex === index ? 'outline outline-2 outline-blue-400' : ''
                        )}
                      >
                        {mode === 'grid' ? 'Grid View' : 'List View'}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className={cn(
          "gap-1.5",
          viewMode === 'grid' && 'grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6',
          viewMode === 'list' && 'flex flex-wrap items-center'
        )}>
          {/* Room Access */}
          <button
            onClick={handleToggleLobby}
            className={actionButtonClass(isLocked
                ? "bg-red-500 text-white"
                : darkMode ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30" : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200")}
          >
            {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
            <span className="text-xs font-bold whitespace-nowrap">{isLocked ? 'Lobby Locked' : 'Lobby Open'}</span>
          </button>

          {/* Hide Names */}
          <button
            onClick={() => {
              onHideNamesChange(!hideNames);
              socket.emit('toggle-privacy', { roomId, hideNames: !hideNames });
            }}
            className={actionButtonClass(
              hideNames
                ? "bg-amber-500 text-white"
                : darkMode ? "bg-blue-500/20 text-blue-400 hover:bg-blue-500/30" : "bg-blue-100 text-blue-700 hover:bg-blue-200"
            )}
          >
            {hideNames ? <EyeOff size={14} /> : <Eye size={14} />}
            <span className="text-xs font-bold whitespace-nowrap">{hideNames ? 'Names Hidden' : 'Names Visible'}</span>
          </button>

          {/* Push Board */}
          <button
            onClick={handlePushBoard}
            className={actionButtonClass(
              darkMode ? "bg-purple-500/20 text-purple-400 hover:bg-purple-500/30" : "bg-purple-100 text-purple-700 hover:bg-purple-200"
            )}
          >
            <Send size={14} />
            <span className="text-xs font-bold whitespace-nowrap">Push My Board</span>
          </button>

          {/* Learning Board Controls */}
          <button
            onClick={onAddWhiteboardPage}
            className={actionButtonClass('bg-emerald-100 text-emerald-700 hover:bg-emerald-200')}
            title="Add Whiteboard Page"
          >
            <Star size={14} />
            <span className="text-xs font-bold whitespace-nowrap">Add Page</span>
          </button>
          <button
            onClick={onShareRoomLink}
            className={actionButtonClass('bg-cyan-100 text-cyan-700 hover:bg-cyan-200')}
            title="Share student join link"
          >
            <Link size={14} />
            <span className="text-xs font-bold whitespace-nowrap">Share Link</span>
          </button>
          <button
            onClick={onStartLiveQuiz}
            className={actionButtonClass('bg-violet-100 text-violet-700 hover:bg-violet-200')}
            title="Start live quiz"
          >
            <Lightbulb size={14} />
            <span className="text-xs font-bold whitespace-nowrap">Live Quiz</span>
          </button>
          <button
            onClick={onStartDrawGuess}
            className={actionButtonClass('bg-orange-100 text-orange-700 hover:bg-orange-200')}
            title="Start draw & guess"
          >
            <Pencil size={14} />
            <span className="text-xs font-bold whitespace-nowrap">Draw & Guess</span>
          </button>
          <button
            onClick={onSpinWheelQuestion}
            className={actionButtonClass('bg-amber-100 text-amber-700 hover:bg-amber-200')}
            title="Spin the wheel question"
          >
            <Clock size={14} />
            <span className="text-xs font-bold whitespace-nowrap">Spin Question</span>
          </button>
          <button
            onClick={onShowRewardsPanel}
            className={actionButtonClass('bg-emerald-100 text-emerald-700 hover:bg-emerald-200')}
            title="Open rewards dashboard"
          >
            <Star size={14} />
            <span className="text-xs font-bold whitespace-nowrap">Rewards</span>
          </button>

          {/* Invite Co-Teacher */}
          <button
            onClick={() => setShowInviteModal(true)}
            className={actionButtonClass(
              darkMode ? "bg-pink-500/20 text-pink-400 hover:bg-pink-500/30" : "bg-pink-100 text-pink-700 hover:bg-pink-200"
            )}
          >
            <UserPlus size={14} />
            <span className="text-xs font-bold whitespace-nowrap">Invite Teacher</span>
          </button>

          {/* Student Links */}
          <button
            onClick={() => setShowLinksModal(true)}
            className={actionButtonClass(
              darkMode ? "bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30" : "bg-cyan-100 text-cyan-700 hover:bg-cyan-200"
            )}
          >
            <Link size={14} />
            <span className="text-xs font-bold whitespace-nowrap">Share Links</span>
          </button>

          {/* Waiting Students */}
          <button
            disabled={Object.keys(waiting).length === 0}
            className={actionButtonClass(
              Object.keys(waiting).length > 0
                ? "bg-amber-500 text-white animate-pulse"
                : darkMode ? "bg-gray-500/20 text-gray-400" : "bg-gray-100 text-gray-400"
            )}
          >
            <Users size={14} />
            <span className="text-xs font-bold whitespace-nowrap">
              Waiting: {Object.keys(waiting).length}
            </span>
          </button>

          {/* Auto-Push Toggle */}
          <button
            className={actionButtonClass(
              darkMode ? "bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30" : "bg-indigo-100 text-indigo-700 hover:bg-indigo-200"
            )}
          >
            <Monitor size={14} />
            <span className="text-xs font-bold whitespace-nowrap">Auto-Sync</span>
          </button>
        </div>
      </div>

      {/* Invite Co-Teacher Modal */}
      <AnimatePresence>
        {showInviteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
            onClick={() => setShowInviteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={cn(
                "w-full max-w-md p-6 rounded-2xl shadow-2xl",
                darkMode ? "bg-stone-900 text-white" : "bg-white text-black"
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <UserPlus size={24} className="text-pink-500" />
                  Invite Co-Teacher
                </h3>
                <button
                  onClick={() => setShowInviteModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={cn(
                    "block text-sm font-bold mb-2",
                    darkMode ? "text-white/80" : "text-gray-700"
                  )}>
                    Co-Teacher Email
                  </label>
                  <input
                    type="email"
                    value={coTeacherEmail}
                    onChange={(e) => setCoTeacherEmail(e.target.value)}
                    placeholder="teacher@school.com"
                    className={cn(
                      "w-full px-4 py-3 rounded-xl outline-none",
                      darkMode 
                        ? "bg-stone-800 text-white placeholder-white/40" 
                        : "bg-gray-100 text-black placeholder-gray-400"
                    )}
                  />
                </div>

                <div className={cn(
                  "p-4 rounded-xl",
                  darkMode ? "bg-blue-500/10 border border-blue-500/30" : "bg-blue-50 border border-blue-200"
                )}>
                  <p className={cn(
                    "text-sm",
                    darkMode ? "text-blue-300" : "text-blue-700"
                  )}>
                    <strong>Note:</strong> Co-teachers have full teacher permissions including:
                  </p>
                  <ul className={cn(
                    "text-sm mt-2 space-y-1 list-disc list-inside",
                    darkMode ? "text-blue-300/80" : "text-blue-600"
                  )}>
                    <li>View all student boards</li>
                    <li>Edit student work</li>
                    <li>Approve/reject students</li>
                    <li>Push board to class</li>
                  </ul>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowInviteModal(false)}
                  className={cn(
                    "flex-1 px-4 py-3 rounded-xl font-bold",
                    darkMode 
                      ? "bg-white/10 text-white hover:bg-white/20" 
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  )}
                >
                  Cancel
                </button>
                <button
                  onClick={handleInviteCoTeacher}
                  className="flex-1 px-4 py-3 bg-pink-600 text-white rounded-xl font-bold hover:bg-pink-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Send size={18} />
                  Send Invite
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Links Modal */}
      <AnimatePresence>
        {showLinksModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
            onClick={() => setShowLinksModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={cn(
                "w-full max-w-lg p-6 rounded-2xl shadow-2xl",
                darkMode ? "bg-stone-900 text-white" : "bg-white text-black"
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Link size={24} className="text-cyan-500" />
                  Share Links
                </h3>
                <button
                  onClick={() => setShowLinksModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                {/* Student Link */}
                <div className={cn(
                  "p-4 rounded-xl border-2",
                  darkMode ? "bg-stone-800 border-white/10" : "bg-gray-50 border-gray-200"
                )}>
                  <div className="flex items-center gap-2 mb-2">
                    <Users size={20} className="text-emerald-500" />
                    <span className="font-bold">Student Join Link</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={getStudentJoinLink()}
                      className={cn(
                        "flex-1 px-3 py-2 rounded-lg text-sm font-mono",
                        darkMode ? "bg-stone-700 text-white" : "bg-white text-black border border-gray-300"
                      )}
                    />
                    <button
                      onClick={() => copyToClipboard(getStudentJoinLink(), 'Student link')}
                      className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                    >
                      <Copy size={16} />
                      Copy
                    </button>
                  </div>
                </div>

                {/* Co-Teacher Link */}
                <div className={cn(
                  "p-4 rounded-xl border-2",
                  darkMode ? "bg-stone-800 border-white/10" : "bg-gray-50 border-gray-200"
                )}>
                  <div className="flex items-center gap-2 mb-2">
                    <UserPlus size={20} className="text-pink-500" />
                    <span className="font-bold">Co-Teacher Link</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={getCoTeacherLink()}
                      className={cn(
                        "flex-1 px-3 py-2 rounded-lg text-sm font-mono",
                        darkMode ? "bg-stone-700 text-white" : "bg-white text-black border border-gray-300"
                      )}
                    />
                    <button
                      onClick={() => copyToClipboard(getCoTeacherLink(), 'Co-teacher link')}
                      className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors flex items-center gap-2"
                    >
                      <Copy size={16} />
                      Copy
                    </button>
                  </div>
                </div>

                {/* Room Info */}
                <div className={cn(
                  "p-4 rounded-xl",
                  darkMode ? "bg-purple-500/10 border border-purple-500/30" : "bg-purple-50 border border-purple-200"
                )}>
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle size={20} className="text-purple-500" />
                    <span className="font-bold">Room Information</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className={cn(darkMode ? "text-white/60" : "text-gray-600")}>Room Code:</span>
                      <span className="font-bold font-mono">{roomId}</span>
                    </div>
                    {pin && (
                      <div className="flex justify-between">
                        <span className={cn(darkMode ? "text-white/60" : "text-gray-600")}>PIN:</span>
                        <span className="font-bold font-mono">{pin}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className={cn(darkMode ? "text-white/60" : "text-gray-600")}>Students:</span>
                      <span className="font-bold">{Object.keys(students).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={cn(darkMode ? "text-white/60" : "text-gray-600")}>Waiting:</span>
                      <span className="font-bold">{Object.keys(waiting).length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
