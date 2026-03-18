import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Hand, MessageSquare, Mic, MicOff, Volume2, VolumeX,
  Eye, EyeOff, Settings, HelpCircle, Flag, Smile,
  Frown, Meh, CheckCircle, XCircle, Clock, AlertTriangle,
  Send, X, Maximize2, Download, Share2
} from 'lucide-react';
import { cn } from '../lib/utils';

interface StudentToolbarProps {
  roomId: string;
  socket: any;
  studentName: string;
  darkMode?: boolean;
}

export const StudentToolbar: React.FC<StudentToolbarProps> = ({
  roomId,
  socket,
  studentName,
  darkMode = false
}) => {
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [status, setStatus] = useState<'ready' | 'need-help' | 'away'>('ready');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null);

  // Raise hand
  const handleRaiseHand = () => {
    setIsHandRaised(!isHandRaised);
    if (socket) {
      socket.emit('student-status', {
        roomId,
        status: !isHandRaised ? 'hand-raised' : 'ready'
      });
    }
  };

  // Toggle mic
  const handleToggleMic = () => {
    setIsMuted(!isMuted);
    if (socket) {
      socket.emit('audio-status', {
        roomId,
        muted: !isMuted
      });
    }
  };

  // Set status
  const handleSetStatus = (newStatus: 'ready' | 'need-help' | 'away') => {
    setStatus(newStatus);
    if (socket) {
      socket.emit('student-status', {
        roomId,
        status: newStatus
      });
    }
  };

  // Send emoji reaction
  const handleSendEmoji = (emoji: string) => {
    setSelectedEmoji(emoji);
    if (socket) {
      socket.emit('emoji-reaction', {
        roomId,
        emoji,
        studentName
      });
    }
    setShowEmojiPicker(false);
    setTimeout(() => setSelectedEmoji(null), 3000);
  };

  // Request help
  const handleRequestHelp = () => {
    if (socket) {
      socket.emit('help-request', {
        roomId,
        studentName,
        message: 'I need help with this problem'
      });
    }
    alert('Help request sent to teacher!');
  };

  // Clear board
  const handleClearBoard = () => {
    if (window.confirm('Clear your whiteboard?')) {
      if (socket) {
        socket.emit('clear-board', { roomId });
      }
    }
  };

  // Save work
  const handleSaveWork = () => {
    alert('Saving your work... (Feature coming soon)');
  };

  return (
    <>
      {/* Student Toolbar */}
      <div className={cn(
        "fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2 p-3 rounded-2xl shadow-2xl",
        darkMode ? "bg-stone-800/90 backdrop-blur-md border border-white/10" : "bg-white/90 backdrop-blur-md border border-black/10"
      )}>
        {/* Raise Hand */}
        <button
          onClick={handleRaiseHand}
          className={cn(
            "p-3 rounded-xl transition-all",
            isHandRaised
              ? "bg-amber-500 text-white animate-pulse"
              : darkMode
                ? "bg-white/10 text-white hover:bg-white/20"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          )}
          title={isHandRaised ? "Lower hand" : "Raise hand"}
        >
          <Hand size={20} />
        </button>

        {/* Status Indicator */}
        <div className="relative">
          <button
            onClick={() => setStatus(status === 'ready' ? 'need-help' : 'ready')}
            className={cn(
              "p-3 rounded-xl transition-all",
              status === 'need-help'
                ? "bg-red-500 text-white animate-pulse"
                : status === 'away'
                  ? "bg-gray-400 text-white"
                  : darkMode
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-emerald-100 text-emerald-700"
            )}
            title={`Status: ${status}`}
          >
            {status === 'ready' ? (
              <CheckCircle size={20} />
            ) : status === 'need-help' ? (
              <AlertTriangle size={20} />
            ) : (
              <Clock size={20} />
            )}
          </button>
        </div>

        {/* Emoji Reactions */}
        <div className="relative">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className={cn(
              "p-3 rounded-xl transition-all",
              darkMode
                ? "bg-white/10 text-white hover:bg-white/20"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            )}
            title="Send reaction"
          >
            <Smile size={20} />
          </button>

          <AnimatePresence>
            {showEmojiPicker && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 10 }}
                className={cn(
                  "absolute bottom-full left-0 mb-2 p-3 rounded-2xl shadow-xl grid grid-cols-3 gap-2",
                  darkMode ? "bg-stone-800 border border-white/10" : "bg-white border border-gray-200"
                )}
              >
                {['👍', '👎', '✅', '❌', '❓', '🎉', '❤️', '🤔', '😅'].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleSendEmoji(emoji)}
                    className="p-2 text-2xl hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Request Help */}
        <button
          onClick={handleRequestHelp}
          className={cn(
            "p-3 rounded-xl transition-all",
            darkMode
              ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
              : "bg-red-100 text-red-700 hover:bg-red-200"
          )}
          title="Request help"
        >
          <Flag size={20} />
        </button>

        {/* Divider */}
        <div className={cn(
          "w-px h-8 mx-1",
          darkMode ? "bg-white/20" : "bg-gray-300"
        )} />

        {/* Clear Board */}
        <button
          onClick={handleClearBoard}
          className={cn(
            "p-3 rounded-xl transition-all",
            darkMode
              ? "bg-white/10 text-white hover:bg-white/20"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          )}
          title="Clear your board"
        >
          <XCircle size={20} />
        </button>

        {/* Save Work */}
        <button
          onClick={handleSaveWork}
          className={cn(
            "p-3 rounded-xl transition-all",
            darkMode
              ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
              : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
          )}
          title="Save your work"
        >
          <Download size={20} />
        </button>

        {/* Fullscreen */}
        <button
          onClick={() => {
            if (!document.fullscreenElement) {
              document.documentElement.requestFullscreen();
            } else {
              document.exitFullscreen();
            }
          }}
          className={cn(
            "p-3 rounded-xl transition-all",
            darkMode
              ? "bg-white/10 text-white hover:bg-white/20"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          )}
          title="Toggle fullscreen"
        >
          <Maximize2 size={20} />
        </button>
      </div>

      {/* Emoji Animation */}
      <AnimatePresence>
        {selectedEmoji && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 50 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[200] pointer-events-none"
          >
            <div className="text-9xl drop-shadow-2xl">{selectedEmoji}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hand Raised Indicator */}
      <AnimatePresence>
        {isHandRaised && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="fixed top-4 right-4 z-[100] flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-full shadow-lg"
          >
            <Hand size={16} className="animate-bounce" />
            <span className="font-bold text-sm">Hand Raised</span>
            <button
              onClick={() => setIsHandRaised(false)}
              className="p-1 hover:bg-white/20 rounded-full"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
