import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Pencil, Eraser, Trash2, Download, Undo, Redo, Square,
  Circle as CircleIcon, Minus, Type, MousePointer2, Lock, Unlock,
  Send, Eye, EyeOff, Moon, Sun, QrCode, Sigma, PieChart, Grid3X3,
  Ruler, Triangle, ChevronDown, Bell, RotateCcw, BookOpen, FileText,
  BarChart2, Youtube, Smile, Lightbulb, ImageIcon, HardDrive,
  LogOut, ClipboardList, MessageSquare, Presentation
} from 'lucide-react';
import { cn } from '../lib/utils';

type ToolType =
  | 'pen' | 'eraser' | 'laser'
  | 'line' | 'rect' | 'circle' | 'text'
  | 'equation' | 'fraction' | 'pie' | 'grid' | 'ruler' | 'protractor';

interface ToolbarProps {
  tool: string;
  setTool: (tool: ToolType) => void;
  color: string;
  setColor: (color: string) => void;
  strokeWidth: number;
  setStrokeWidth: (width: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onDownload: () => void;
  onSaveToUSB?: () => void;
  onAutoSave?: () => void;
  // Teacher specific
  isTeacher?: boolean;
  isLocked?: boolean;
  onToggleLock?: () => void;
  onPushBoard?: () => void;
  onClearAll?: () => void;
  hideNames?: boolean;
  onTogglePrivacy?: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  onShowQR?: () => void;
  waitingCount?: number;
  onShowWaiting?: () => void;
  onShowTemplates?: () => void;
  onShowNotes?: () => void;
  onShowPoll?: () => void;
  onShowVideo?: () => void;
  onShowStatus?: () => void;
  onShowImageUpload?: () => void;
  onShowLearningHub?: () => void;
  isRecording?: boolean;
  setIsRecording?: (recording: boolean) => void;
}

export const Toolbar: React.FC<ToolbarProps> = React.memo(({
  tool, setTool, color, setColor, strokeWidth, setStrokeWidth,
  onUndo, onRedo, onClear, onDownload,
  onSaveToUSB, onAutoSave,
  isTeacher, isLocked, onToggleLock, onPushBoard, onClearAll, hideNames, onTogglePrivacy,
  darkMode, onToggleDarkMode, onShowQR, waitingCount, onShowWaiting,
  onShowTemplates, onShowNotes, onShowPoll, onShowVideo, onShowStatus, onShowImageUpload, onShowLearningHub,
  isRecording, setIsRecording
}) => {
  const [showMath, setShowMath] = useState(false);
  const mathMenuRef = useRef<HTMLDivElement>(null);

  // Close math menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (mathMenuRef.current && !mathMenuRef.current.contains(e.target as Node)) {
        setShowMath(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  return (
    <div className={cn(
      "flex flex-wrap items-center justify-between p-2 border-b transition-colors",
      darkMode ? "bg-stone-900 border-white/10 text-white" : "bg-stone-50 border-black/5 text-black"
    )}>
      <div className="flex items-center gap-1 flex-wrap">
        <button
          type="button"
          onClick={() => setTool('pen')}
          className={cn(
            "p-2 rounded-lg transition-colors",
            tool === 'pen' ? (darkMode ? "bg-white text-black" : "bg-black text-white") : (darkMode ? "hover:bg-white/10" : "hover:bg-black/5")
          )}
          title="Pen"
          aria-label="Pen Tool"
        >
          <Pencil size={18} />
        </button>
        <button
          type="button"
          onClick={() => setTool('eraser')}
          className={cn(
            "p-2 rounded-lg transition-colors",
            tool === 'eraser' ? (darkMode ? "bg-white text-black" : "bg-black text-white") : (darkMode ? "hover:bg-white/10" : "hover:bg-black/5")
          )}
          title="Eraser"
          aria-label="Eraser Tool"
        >
          <Eraser size={18} />
        </button>
        <button
          type="button"
          onClick={() => setTool('laser')}
          className={cn(
            "p-2 rounded-lg transition-colors",
            tool === 'laser' ? (darkMode ? "bg-white text-black" : "bg-black text-white") : (darkMode ? "hover:bg-white/10" : "hover:bg-black/5")
          )}
          title="Laser Pointer"
          aria-label="Laser Pointer Tool"
        >
          <MousePointer2 size={18} />
        </button>

        <div className={cn("w-px h-6 mx-1", darkMode ? "bg-white/10" : "bg-black/10")} />

        <button
          type="button"
          onClick={() => setTool('line')}
          className={cn(
            "p-2 rounded-lg transition-colors",
            tool === 'line' ? (darkMode ? "bg-white text-black" : "bg-black text-white") : (darkMode ? "hover:bg-white/10" : "hover:bg-black/5")
          )}
          title="Line"
          aria-label="Line Tool"
        >
          <Minus size={18} />
        </button>
        <button
          type="button"
          onClick={() => setTool('rect')}
          className={cn(
            "p-2 rounded-lg transition-colors",
            tool === 'rect' ? (darkMode ? "bg-white text-black" : "bg-black text-white") : (darkMode ? "hover:bg-white/10" : "hover:bg-black/5")
          )}
          title="Rectangle"
          aria-label="Rectangle Tool"
        >
          <Square size={18} />
        </button>
        <button
          type="button"
          onClick={() => setTool('circle')}
          className={cn(
            "p-2 rounded-lg transition-colors",
            tool === 'circle' ? (darkMode ? "bg-white text-black" : "bg-black text-white") : (darkMode ? "hover:bg-white/10" : "hover:bg-black/5")
          )}
          title="Circle"
          aria-label="Circle Tool"
        >
          <CircleIcon size={18} />
        </button>
        <button
          type="button"
          onClick={() => setTool('text')}
          className={cn(
            "p-2 rounded-lg transition-colors",
            tool === 'text' ? (darkMode ? "bg-white text-black" : "bg-black text-white") : (darkMode ? "hover:bg-white/10" : "hover:bg-black/5")
          )}
          title="Text"
          aria-label="Text Tool"
        >
          <Type size={18} />
        </button>

        <div className="relative" ref={mathMenuRef}>
          <button
            type="button"
            onClick={() => setShowMath(!showMath)}
            className={cn(
              "p-2 rounded-lg transition-colors flex items-center gap-1",
              ['equation', 'fraction', 'pie', 'grid', 'ruler', 'protractor'].includes(tool) ? (darkMode ? "bg-white text-black" : "bg-black text-white") : (darkMode ? "hover:bg-white/10" : "hover:bg-black/5")
            )}
            title="Math Tools"
            aria-label="Math Tools"
          >
            <Sigma size={18} />
            <ChevronDown size={12} />
          </button>

          <AnimatePresence>
            {showMath && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={cn(
                  "absolute top-full left-0 mt-2 z-50 rounded-xl shadow-xl border p-2 grid grid-cols-2 gap-1 min-w-[140px]",
                  darkMode ? "bg-stone-800 border-white/10" : "bg-white border-black/5"
                )}
              >
                {[
                  { id: 'equation', icon: Sigma, label: 'Equation' },
                  { id: 'fraction', icon: Type, label: 'Fraction' },
                  { id: 'pie', icon: PieChart, label: 'Pie Chart' },
                  { id: 'grid', icon: Grid3X3, label: 'Grid' },
                  { id: 'ruler', icon: Ruler, label: 'Ruler' },
                  { id: 'protractor', icon: Triangle, label: 'Protractor' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => { setTool(item.id as ToolType); setShowMath(false); }}
                    className={cn(
                      "flex items-center gap-2 p-2 rounded-lg text-xs font-bold transition-colors",
                      tool === item.id ? (darkMode ? "bg-white text-black" : "bg-black text-white") : (darkMode ? "hover:bg-white/5" : "hover:bg-black/5")
                    )}
                    aria-label={item.label}
                  >
                    <item.icon size={14} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className={cn("w-px h-6 mx-1", darkMode ? "bg-white/10" : "bg-black/10")} />

        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border-none bg-transparent"
          title="Color Picker"
          aria-label="Color Picker"
        />
        <select
          value={strokeWidth}
          onChange={(e) => setStrokeWidth(Number(e.target.value))}
          className={cn(
            "text-xs font-medium border rounded px-1 py-1 transition-colors",
            darkMode ? "bg-stone-800 border-white/10 text-white" : "bg-white border-black/10 text-black"
          )}
          aria-label="Brush Size"
        >
          <option value={2}>Thin</option>
          <option value={5}>Medium</option>
          <option value={10}>Thick</option>
          <option value={20}>Extra Thick</option>
        </select>
      </div>
      
      <div className="flex items-center gap-1 flex-wrap">
        {isTeacher && (
          <>
            {waitingCount !== undefined && waitingCount > 0 && (
              <button
                type="button"
                onClick={() => onShowWaiting?.()}
                className="flex items-center gap-2 px-3 py-1.5 bg-amber-500 text-white rounded-full text-[10px] font-bold animate-pulse mr-1"
                aria-label={`${waitingCount} waiting students`}
              >
                <Bell size={12} />
                <span>{waitingCount} Waiting</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onShowQR?.()}
              className={cn(
                "p-2 rounded-lg transition-colors",
                darkMode ? "hover:bg-white/10" : "hover:bg-black/5"
              )}
              title="Show QR Code"
              aria-label="Show QR Code"
            >
              <QrCode size={18} />
            </button>
            <div className={cn("w-px h-6 mx-1", darkMode ? "bg-white/10" : "bg-black/10")} />
          </>
        )}

        <button
          type="button"
          onClick={() => onShowTemplates?.()}
          className={cn(
            "p-2 rounded-lg transition-colors",
            darkMode ? "hover:bg-white/10" : "hover:bg-black/5"
          )}
          title="Templates Gallery"
          aria-label="Templates Gallery"
        >
          <BookOpen size={18} />
        </button>
        <button
          type="button"
          onClick={() => onShowNotes?.()}
          className={cn(
            "p-2 rounded-lg transition-colors",
            darkMode ? "hover:bg-white/10" : "hover:bg-black/5"
          )}
          title="Shared Notes"
          aria-label="Shared Notes"
        >
          <FileText size={18} />
        </button>
        <button
          type="button"
          onClick={() => onShowPoll?.()}
          className={cn(
            "p-2 rounded-lg transition-colors",
            darkMode ? "hover:bg-white/10" : "hover:bg-black/5"
          )}
          title="Class Polls"
          aria-label="Class Polls"
        >
          <BarChart2 size={18} />
        </button>
        <button
          type="button"
          onClick={() => onShowVideo?.()}
          className={cn(
            "p-2 rounded-lg transition-colors",
            darkMode ? "hover:bg-white/10" : "hover:bg-black/5"
          )}
          title="Share External Video"
          aria-label="Share External Video"
        >
          <Youtube size={18} />
        </button>
        <button
          type="button"
          onClick={() => onShowLearningHub?.()}
          className={cn(
            "p-2 rounded-lg transition-colors",
            darkMode ? "hover:bg-white/10" : "hover:bg-black/5"
          )}
          title="Learning Hub"
          aria-label="Learning Hub"
        >
          <Lightbulb size={18} />
        </button>
        <button
          type="button"
          onClick={() => onShowStatus?.()}
          className={cn(
            "p-2 rounded-lg transition-colors",
            darkMode ? "hover:bg-white/10" : "hover:bg-black/5"
          )}
          title="Set Status / Emoji"
          aria-label="Set Status or Emoji"
        >
          <Smile size={18} />
        </button>
        <button
          type="button"
          onClick={() => onShowImageUpload?.()}
          className={cn(
            "p-2 rounded-lg transition-colors",
            darkMode ? "hover:bg-white/10" : "hover:bg-black/5"
          )}
          title="Upload Image"
          aria-label="Upload Image"
        >
          <ImageIcon size={18} />
        </button>

        <button
          type="button"
          onClick={() => setIsRecording?.(!Boolean(isRecording))}
          className={cn(
            "p-2 rounded-lg transition-colors flex items-center gap-2",
            isRecording ? "bg-red-500 text-white animate-pulse" : (darkMode ? "hover:bg-white/10" : "hover:bg-black/5")
          )}
          title={isRecording ? "Stop Recording" : "Start Recording"}
          aria-label={isRecording ? "Stop Recording" : "Start Recording"}
        >
          <div className={cn("w-2 h-2 rounded-full", isRecording ? "bg-white" : "bg-red-500")} />
          <span className="text-[10px] font-bold uppercase tracking-widest">{isRecording ? 'Recording' : 'Record'}</span>
        </button>

        <div className={cn("w-px h-6 mx-1", darkMode ? "bg-white/10" : "bg-black/10")} />

        <button
          type="button"
          onClick={() => onToggleDarkMode?.()}
          className={cn(
            "p-2 rounded-lg transition-colors",
            darkMode ? "hover:bg-white/10" : "hover:bg-black/5"
          )}
          title="Toggle Dark Mode"
          aria-label="Toggle Dark Mode"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button
          type="button"
          onClick={() => onUndo?.()}
          className={cn(
            "p-2 rounded-lg transition-colors",
            darkMode ? "hover:bg-white/10" : "hover:bg-black/5"
          )}
          title="Undo"
          aria-label="Undo"
        >
          <Undo size={18} />
        </button>
        <button
          type="button"
          onClick={() => onRedo?.()}
          className={cn(
            "p-2 rounded-lg transition-colors",
            darkMode ? "hover:bg-white/10" : "hover:bg-black/5"
          )}
          title="Redo"
          aria-label="Redo"
        >
          <Redo size={18} />
        </button>
        <button
          type="button"
          onClick={() => onClear?.()}
          className={cn(
            "p-2 rounded-lg transition-colors",
            darkMode ? "hover:bg-red-500/10 text-red-400" : "hover:bg-red-50 text-red-500"
          )}
          title="Clear My Board"
          aria-label="Clear My Board"
        >
          <RotateCcw size={18} />
        </button>
        <button
          type="button"
          onClick={() => onDownload?.()}
          className={cn(
            "p-2 rounded-lg transition-colors",
            darkMode ? "hover:bg-white/10" : "hover:bg-black/5"
          )}
          title="Download PNG"
          aria-label="Download PNG"
        >
          <Download size={18} />
        </button>
        {isTeacher && onSaveToUSB && (
          <button
            type="button"
            onClick={() => onSaveToUSB()}
            className={cn(
              "p-2 rounded-lg transition-colors",
              darkMode ? "hover:bg-emerald-500/10 text-emerald-400" : "hover:bg-emerald-50 text-emerald-600"
            )}
            title="Save to PC/USB"
            aria-label="Save to PC or USB"
          >
            <HardDrive size={18} />
          </button>
        )}
      </div>
    </div>
  );
});
