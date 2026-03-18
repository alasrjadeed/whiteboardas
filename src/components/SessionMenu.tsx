import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings, Lock, Unlock, Users, UserPlus, UserX, 
  Clock, Calendar, Video, Mic, Camera, Monitor,
  Download, Upload, Share2, Link, Copy, ExternalLink,
  MessageSquare, MessageCircle, Hand, Flag, Star,
  Eye, EyeOff, Volume2, VolumeX, Wifi, WifiOff,
  RefreshCw, Save, FolderOpen, Trash2, CheckCircle, X
} from 'lucide-react';
import { cn } from '../lib/utils';

interface SessionMenuProps {
  roomId: string;
  socket: any;
  isTeacher: boolean;
  isLocked: boolean;
  hideNames: boolean;
  onLockChange: (locked: boolean) => void;
  onHideNamesChange: (hidden: boolean) => void;
  darkMode?: boolean;
}

export const SessionMenu: React.FC<SessionMenuProps> = ({
  roomId,
  socket,
  isTeacher,
  isLocked,
  hideNames,
  onLockChange,
  onHideNamesChange,
  darkMode = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'settings' | 'tools' | 'sharing'>('settings');

  // Session settings
  const [allowZoom, setAllowZoom] = useState(true);
  const [broadcastCursor, setBroadcastCursor] = useState(false);
  const [autoPopulate, setAutoPopulate] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  // Handler functions
  const handleToggleLock = () => {
    onLockChange(!isLocked);
    if (socket) {
      socket.emit('lock-room', { roomId, locked: !isLocked });
    }
  };

  const handleToggleHideNames = () => {
    onHideNamesChange(!hideNames);
    if (socket) {
      socket.emit('toggle-privacy', { roomId, hideNames: !hideNames });
    }
  };

  const handleCopyLink = () => {
    const joinLink = `${window.location.origin}/join-session?roomId=${roomId}`;
    navigator.clipboard.writeText(joinLink);
    alert('Join link copied to clipboard!');
  };

  const handleShareSession = () => {
    const joinLink = `${window.location.origin}/join-session?roomId=${roomId}`;
    if (navigator.share) {
      navigator.share({
        title: 'Join Whiteboard Session',
        text: `Join our whiteboard session! Room code: ${roomId}`,
        url: joinLink
      });
    } else {
      handleCopyLink();
    }
  };

  if (!isTeacher) return null;

  return (
    <>
      {/* Session Menu Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "p-3 rounded-xl transition-colors shadow-lg",
          darkMode 
            ? "bg-white/10 text-white hover:bg-white/20" 
            : "bg-black/5 text-black hover:bg-black/10"
        )}
        title="Session Menu"
      >
        <Settings size={20} />
      </button>

      {/* Session Menu Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[200] p-4"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={cn(
                "bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[80vh] overflow-hidden",
                darkMode ? "bg-stone-900 text-white" : "bg-white text-black"
              )}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-white/20 rounded-xl">
                      <Settings className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white">Session Menu</h2>
                      <p className="text-white/80 text-sm">Room: {roomId}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 hover:bg-white/20 rounded-xl transition-colors text-white"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('settings')}
                  className={cn(
                    "flex-1 py-4 font-semibold transition-colors border-b-2",
                    activeTab === 'settings'
                      ? "border-emerald-500 text-emerald-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  )}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Settings size={18} />
                    Settings
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('tools')}
                  className={cn(
                    "flex-1 py-4 font-semibold transition-colors border-b-2",
                    activeTab === 'tools'
                      ? "border-emerald-500 text-emerald-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  )}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Monitor size={18} />
                    Tools
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('sharing')}
                  className={cn(
                    "flex-1 py-4 font-semibold transition-colors border-b-2",
                    activeTab === 'sharing'
                      ? "border-emerald-500 text-emerald-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  )}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Share2 size={18} />
                    Sharing
                  </div>
                </button>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto max-h-96">
                {activeTab === 'settings' && (
                  <div className="space-y-6">
                    {/* Room Access */}
                    <div>
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <Lock size={20} />
                        Room Access
                      </h3>
                      <div className="space-y-3">
                        <button
                          onClick={handleToggleLock}
                          className={cn(
                            "w-full p-4 rounded-xl border-2 transition-all flex items-center justify-between",
                            isLocked
                              ? "border-red-500 bg-red-50 text-red-700"
                              : "border-gray-200 hover:border-emerald-500"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            {isLocked ? <Lock size={20} /> : <Unlock size={20} />}
                            <div className="text-left">
                              <p className="font-bold">{isLocked ? 'Room Locked' : 'Room Unlocked'}</p>
                              <p className="text-sm opacity-70">
                                {isLocked ? 'Students need approval to join' : 'Students can join freely'}
                              </p>
                            </div>
                          </div>
                          <div className={cn(
                            "w-12 h-6 rounded-full transition-colors",
                            isLocked ? "bg-red-500" : "bg-gray-300"
                          )}>
                            <div className={cn(
                              "w-6 h-6 rounded-full bg-white transition-transform",
                              isLocked ? "translate-x-6" : "translate-x-0"
                            )} />
                          </div>
                        </button>

                        <button
                          onClick={handleToggleHideNames}
                          className={cn(
                            "w-full p-4 rounded-xl border-2 transition-all flex items-center justify-between",
                            hideNames
                              ? "border-amber-500 bg-amber-50 text-amber-700"
                              : "border-gray-200 hover:border-emerald-500"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            {hideNames ? <EyeOff size={20} /> : <Eye size={20} />}
                            <div className="text-left">
                              <p className="font-bold">{hideNames ? 'Hide Names Active' : 'Show Names'}</p>
                              <p className="text-sm opacity-70">
                                {hideNames ? 'Student names are hidden for privacy' : 'Student names are visible'}
                              </p>
                            </div>
                          </div>
                          <div className={cn(
                            "w-12 h-6 rounded-full transition-colors",
                            hideNames ? "bg-amber-500" : "bg-gray-300"
                          )}>
                            <div className={cn(
                              "w-6 h-6 rounded-full bg-white transition-transform",
                              hideNames ? "translate-x-6" : "translate-x-0"
                            )} />
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Advanced Settings */}
                    <div>
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <Settings size={20} />
                        Advanced Settings
                      </h3>
                      <div className="space-y-3">
                        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer">
                          <div className="flex items-center gap-3">
                            <RefreshCw size={20} className="text-gray-600" />
                            <div>
                              <p className="font-bold">Allow Zoom</p>
                              <p className="text-sm text-gray-500">Students can zoom in/out</p>
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            checked={allowZoom}
                            onChange={(e) => setAllowZoom(e.target.checked)}
                            className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                          />
                        </label>

                        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer">
                          <div className="flex items-center gap-3">
                            <Monitor size={20} className="text-gray-600" />
                            <div>
                              <p className="font-bold">Broadcast Cursor</p>
                              <p className="text-sm text-gray-500">Students see your cursor</p>
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            checked={broadcastCursor}
                            onChange={(e) => setBroadcastCursor(e.target.checked)}
                            className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                          />
                        </label>

                        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer">
                          <div className="flex items-center gap-3">
                            <Users size={20} className="text-gray-600" />
                            <div>
                              <p className="font-bold">Auto-populate</p>
                              <p className="text-sm text-gray-500">Auto-add students to groups</p>
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            checked={autoPopulate}
                            onChange={(e) => setAutoPopulate(e.target.checked)}
                            className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                          />
                        </label>

                        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer">
                          <div className="flex items-center gap-3">
                            <Star size={20} className="text-gray-600" />
                            <div>
                              <p className="font-bold">Focus Mode</p>
                              <p className="text-sm text-gray-500">Students see only your board</p>
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            checked={focusMode}
                            onChange={(e) => setFocusMode(e.target.checked)}
                            className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'tools' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <Monitor size={20} />
                        Teaching Tools
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <button className="p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors flex flex-col items-center gap-2">
                          <Video size={24} className="text-blue-600" />
                          <span className="font-bold text-sm">Screen Share</span>
                        </button>
                        <button className="p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors flex flex-col items-center gap-2">
                          <Mic size={24} className="text-purple-600" />
                          <span className="font-bold text-sm">Voice Chat</span>
                        </button>
                        <button className="p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-colors flex flex-col items-center gap-2">
                          <Hand size={24} className="text-green-600" />
                          <span className="font-bold text-sm">Raise Hand</span>
                        </button>
                        <button className="p-4 bg-red-50 hover:bg-red-100 rounded-xl transition-colors flex flex-col items-center gap-2">
                          <Flag size={24} className="text-red-600" />
                          <span className="font-bold text-sm">Get Attention</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <MessageSquare size={20} />
                        Communication
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <button className="p-4 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors flex flex-col items-center gap-2">
                          <MessageCircle size={24} className="text-emerald-600" />
                          <span className="font-bold text-sm">Class Chat</span>
                        </button>
                        <button className="p-4 bg-amber-50 hover:bg-amber-100 rounded-xl transition-colors flex flex-col items-center gap-2">
                          <Volume2 size={24} className="text-amber-600" />
                          <span className="font-bold text-sm">Broadcast</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'sharing' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <Link size={20} />
                        Share Session
                      </h3>
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <p className="text-sm font-bold text-gray-700 mb-2">Join Link:</p>
                        <div className="flex gap-2 mb-4">
                          <input
                            type="text"
                            readOnly
                            value={`${window.location.origin}/join-session?roomId=${roomId}`}
                            className="flex-1 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-mono"
                          />
                          <button
                            onClick={handleCopyLink}
                            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                          >
                            <Copy size={16} />
                            Copy
                          </button>
                        </div>
                        <button
                          onClick={handleShareSession}
                          className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-bold hover:from-emerald-600 hover:to-teal-600 transition-colors flex items-center justify-center gap-2"
                        >
                          <Share2 size={18} />
                          Share Session
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <Users size={20} />
                        Invite Students
                      </h3>
                      <div className="p-4 bg-emerald-50 rounded-xl border-2 border-emerald-200">
                        <div className="flex items-center gap-3 mb-3">
                          <CheckCircle size={20} className="text-emerald-600" />
                          <p className="font-bold text-emerald-900">Room Code: {roomId}</p>
                        </div>
                        <p className="text-sm text-emerald-700">
                          Share this code with your students. They can join at any time while the room is unlocked.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-6 py-3 text-gray-700 bg-gray-200 rounded-xl font-bold hover:bg-gray-300 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    // Save all settings
                    if (socket) {
                      socket.emit('update-room-settings', {
                        roomId,
                        allowZoom,
                        broadcastCursor,
                        autoPopulate,
                        focusMode
                      });
                    }
                    setIsOpen(false);
                    alert('Settings saved successfully!');
                  }}
                  className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center gap-2"
                >
                  <Save size={18} />
                  Save Settings
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
