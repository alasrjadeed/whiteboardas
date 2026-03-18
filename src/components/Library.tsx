import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, FolderPlus, Save, Upload, Download, Trash2, 
  Edit2, Search, Grid3X3, List, X, Check, AlertTriangle,
  FileText, Clock, Star, FolderOpen, Copy, Share2
} from 'lucide-react';
import { cn } from '../lib/utils';

interface LibraryProps {
  roomId: string;
  socket: any;
  currentLines: any[];
  darkMode?: boolean;
  isOpen: boolean;
  onClose: () => void;
}

interface WhiteboardTemplate {
  id: string;
  name: string;
  lines: any[];
  folderId: string;
  createdAt: string;
  updatedAt: string;
  isFavorite: boolean;
  thumbnail?: string;
}

interface Folder {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export const Library: React.FC<LibraryProps> = ({
  roomId,
  socket,
  currentLines,
  darkMode = false,
  isOpen,
  onClose
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [templates, setTemplates] = useState<WhiteboardTemplate[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [folderName, setFolderName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<WhiteboardTemplate | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // Load library from localStorage on mount
  useEffect(() => {
    const savedTemplates = localStorage.getItem(`library-templates-${roomId}`);
    const savedFolders = localStorage.getItem(`library-folders-${roomId}`);
    
    if (savedTemplates) {
      setTemplates(JSON.parse(savedTemplates));
    }
    if (savedFolders) {
      setFolders(JSON.parse(savedFolders));
    } else {
      // Create default folders
      const defaultFolders: Folder[] = [
        { id: '1', name: 'Mathematics', color: 'bg-blue-500', createdAt: new Date().toISOString() },
        { id: '2', name: 'Science', color: 'bg-green-500', createdAt: new Date().toISOString() },
        { id: '3', name: 'Language Arts', color: 'bg-purple-500', createdAt: new Date().toISOString() },
        { id: '4', name: 'General', color: 'bg-gray-500', createdAt: new Date().toISOString() }
      ];
      setFolders(defaultFolders);
      localStorage.setItem(`library-folders-${roomId}`, JSON.stringify(defaultFolders));
    }
  }, [roomId]);

  // Save current board to library
  const handleSaveBoard = () => {
    if (!templateName.trim()) {
      alert('Please enter a name for your whiteboard');
      return;
    }

    const newTemplate: WhiteboardTemplate = {
      id: Date.now().toString(),
      name: templateName,
      lines: currentLines,
      folderId: selectedFolder || '4', // Default to General
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isFavorite: false
    };

    const updatedTemplates = [...templates, newTemplate];
    setTemplates(updatedTemplates);
    localStorage.setItem(`library-templates-${roomId}`, JSON.stringify(updatedTemplates));
    
    setTemplateName('');
    setShowSaveModal(false);
    alert('✅ Whiteboard saved to library!');

    // Notify via socket
    if (socket) {
      socket.emit('library-board-saved', {
        roomId,
        templateId: newTemplate.id,
        templateName: newTemplate.name
      });
    }
  };

  // Load template to current board
  const handleLoadTemplate = (template: WhiteboardTemplate) => {
    if (socket) {
      socket.emit('library-board-load', {
        roomId,
        templateId: template.id,
        templateName: template.name,
        lines: template.lines
      });
    }
    alert(`📥 Loaded "${template.name}" to your whiteboard!`);
    onClose();
  };

  // Delete template
  const handleDeleteTemplate = (templateId: string) => {
    if (window.confirm('Are you sure you want to delete this whiteboard?')) {
      const updatedTemplates = templates.filter(t => t.id !== templateId);
      setTemplates(updatedTemplates);
      localStorage.setItem(`library-templates-${roomId}`, JSON.stringify(updatedTemplates));
    }
  };

  // Toggle favorite
  const handleToggleFavorite = (templateId: string) => {
    const updatedTemplates = templates.map(t => 
      t.id === templateId ? { ...t, isFavorite: !t.isFavorite } : t
    );
    setTemplates(updatedTemplates);
    localStorage.setItem(`library-templates-${roomId}`, JSON.stringify(updatedTemplates));
  };

  // Create new folder
  const handleCreateFolder = () => {
    if (!folderName.trim()) {
      alert('Please enter a folder name');
      return;
    }

    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-red-500', 'bg-amber-500'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newFolder: Folder = {
      id: Date.now().toString(),
      name: folderName,
      color: randomColor,
      createdAt: new Date().toISOString()
    };

    const updatedFolders = [...folders, newFolder];
    setFolders(updatedFolders);
    localStorage.setItem(`library-folders-${roomId}`, JSON.stringify(updatedFolders));
    
    setFolderName('');
    setShowCreateFolderModal(false);
  };

  // Delete folder
  const handleDeleteFolder = (folderId: string) => {
    if (folderId === '4') {
      alert('Cannot delete the default "General" folder');
      return;
    }
    if (window.confirm('Delete this folder? Templates will be moved to General folder.')) {
      const updatedFolders = folders.filter(f => f.id !== folderId);
      setFolders(updatedFolders);
      localStorage.setItem(`library-folders-${roomId}`, JSON.stringify(updatedFolders));
      
      // Move templates to General folder
      const updatedTemplates = templates.map(t => 
        t.folderId === folderId ? { ...t, folderId: '4' } : t
      );
      setTemplates(updatedTemplates);
      localStorage.setItem(`library-templates-${roomId}`, JSON.stringify(updatedTemplates));
    }
  };

  // Filter templates
  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFolder = !selectedFolder || template.folderId === selectedFolder;
    return matchesSearch && matchesFolder;
  });

  // Get folder by ID
  const getFolder = (id: string) => folders.find(f => f.id === id);

  if (!isOpen) return null;

  return (
    <>
      {/* Library Modal */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className={cn(
            "w-full max-w-6xl max-h-[85vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col",
            darkMode ? "bg-stone-900 text-white" : "bg-white text-black"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 rounded-xl">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Whiteboard Library</h2>
                  <p className="text-white/80 text-sm">Save, organize, and reuse your whiteboards</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors text-white"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          {/* Toolbar */}
          <div className={cn(
            "p-4 border-b flex items-center justify-between gap-4",
            darkMode ? "border-white/10" : "border-gray-200"
          )}>
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className={cn(
                "absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5",
                darkMode ? "text-white/40" : "text-gray-400"
              )} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search whiteboards..."
                className={cn(
                  "w-full pl-10 pr-4 py-2.5 rounded-xl outline-none transition-all",
                  darkMode 
                    ? "bg-stone-800 text-white placeholder-white/40" 
                    : "bg-gray-100 text-black placeholder-gray-400"
                )}
              />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSaveModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors"
              >
                <Save size={18} />
                Save Current Board
              </button>
              <button
                onClick={() => setShowCreateFolderModal(true)}
                className={cn(
                  "p-2.5 rounded-xl transition-colors",
                  darkMode 
                    ? "bg-white/10 text-white hover:bg-white/20" 
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                )}
                title="Create Folder"
              >
                <FolderPlus size={20} />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  "p-2.5 rounded-xl transition-colors",
                  viewMode === 'grid'
                    ? "bg-emerald-600 text-white"
                    : darkMode 
                      ? "bg-white/10 text-white hover:bg-white/20" 
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                )}
                title="Grid View"
              >
                <Grid3X3 size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  "p-2.5 rounded-xl transition-colors",
                  viewMode === 'list'
                    ? "bg-emerald-600 text-white"
                    : darkMode 
                      ? "bg-white/10 text-white hover:bg-white/20" 
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                )}
                title="List View"
              >
                <List size={20} />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden flex">
            {/* Folders Sidebar */}
            <div className={cn(
              "w-64 border-r p-4 overflow-y-auto",
              darkMode ? "border-white/10 bg-stone-800/50" : "border-gray-200 bg-gray-50"
            )}>
              <h3 className={cn(
                "text-sm font-bold uppercase tracking-wider mb-3",
                darkMode ? "text-white/60" : "text-gray-500"
              )}>
                Folders
              </h3>
              
              <button
                onClick={() => setSelectedFolder(null)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-2 transition-colors",
                  !selectedFolder
                    ? "bg-emerald-600 text-white"
                    : darkMode 
                      ? "hover:bg-white/10 text-white" 
                      : "hover:bg-gray-200 text-gray-700"
                )}
              >
                <FolderOpen size={18} />
                <span className="font-medium">All Whiteboards</span>
                <span className={cn(
                  "ml-auto text-xs",
                  !selectedFolder ? "text-white/80" : "opacity-50"
                )}>
                  {templates.length}
                </span>
              </button>

              <button
                onClick={() => setSelectedFolder('favorites')}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-2 transition-colors",
                  selectedFolder === 'favorites'
                    ? "bg-amber-500 text-white"
                    : darkMode 
                      ? "hover:bg-white/10 text-white" 
                      : "hover:bg-gray-200 text-gray-700"
                )}
              >
                <Star size={18} />
                <span className="font-medium">Favorites</span>
                <span className={cn(
                  "ml-auto text-xs",
                  selectedFolder === 'favorites' ? "text-white/80" : "opacity-50"
                )}>
                  {templates.filter(t => t.isFavorite).length}
                </span>
              </button>

              <div className={cn(
                "my-3 border-t",
                darkMode ? "border-white/10" : "border-gray-200"
              )} />

              {folders.map((folder) => (
                <div key={folder.id} className="group relative">
                  <button
                    onClick={() => setSelectedFolder(folder.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-2 transition-colors",
                      selectedFolder === folder.id
                        ? "bg-emerald-600 text-white"
                        : darkMode 
                          ? "hover:bg-white/10 text-white" 
                          : "hover:bg-gray-200 text-gray-700"
                    )}
                  >
                    <div className={cn("w-3 h-3 rounded-full", folder.color)} />
                    <span className="font-medium flex-1 text-left">{folder.name}</span>
                    <span className={cn(
                      "text-xs",
                      selectedFolder === folder.id ? "text-white/80" : "opacity-50"
                    )}>
                      {templates.filter(t => t.folderId === folder.id).length}
                    </span>
                  </button>
                  {folder.id !== '4' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFolder(folder.id);
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white rounded transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Templates Grid/List */}
            <div className="flex-1 overflow-y-auto p-6">
              {filteredTemplates.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <BookOpen size={64} className={cn(
                    "mb-4",
                    darkMode ? "text-white/20" : "text-gray-300"
                  )} />
                  <h3 className={cn(
                    "text-lg font-bold mb-2",
                    darkMode ? "text-white/40" : "text-gray-400"
                  )}>
                    No whiteboards yet
                  </h3>
                  <p className={cn(
                    "text-sm mb-4",
                    darkMode ? "text-white/30" : "text-gray-300"
                  )}>
                    Save your current whiteboard to get started
                  </p>
                  <button
                    onClick={() => setShowSaveModal(true)}
                    className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center gap-2"
                  >
                    <Save size={18} />
                    Save Current Board
                  </button>
                </div>
              ) : (
                <div className={cn(
                  "gap-4",
                  viewMode === 'grid' 
                    ? "grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" 
                    : "flex flex-col"
                )}>
                  {filteredTemplates.map((template) => {
                    const folder = getFolder(template.folderId);
                    return (
                      <div
                        key={template.id}
                        className={cn(
                          "rounded-2xl border-2 overflow-hidden transition-all hover:shadow-xl group",
                          darkMode 
                            ? "bg-stone-800 border-white/10 hover:border-emerald-500/50" 
                            : "bg-white border-gray-200 hover:border-emerald-500/50"
                        )}
                      >
                        {/* Thumbnail Preview */}
                        <div className={cn(
                          "h-32 flex items-center justify-center cursor-pointer",
                          darkMode ? "bg-stone-700" : "bg-gray-50"
                        )}
                        onClick={() => {
                          setSelectedTemplate(template);
                          setShowPreview(true);
                        }}
                        >
                          {template.lines && template.lines.length > 0 ? (
                            <div className="text-xs opacity-50">
                              {template.lines.length} elements
                            </div>
                          ) : (
                            <FileText size={32} className="opacity-30" />
                          )}
                        </div>

                        {/* Info */}
                        <div className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-bold truncate flex-1">{template.name}</h4>
                            <button
                              onClick={() => handleToggleFavorite(template.id)}
                              className={cn(
                                "p-1 rounded transition-colors",
                                template.isFavorite 
                                  ? "text-amber-500" 
                                  : "opacity-30 hover:opacity-100"
                              )}
                            >
                              <Star size={16} fill={template.isFavorite ? 'currentColor' : 'none'} />
                            </button>
                          </div>
                          
                          <div className="flex items-center gap-2 mb-3">
                            {folder && (
                              <span className={cn(
                                "px-2 py-0.5 rounded-full text-xs font-bold text-white",
                                folder.color
                              )}>
                                {folder.name}
                              </span>
                            )}
                          </div>

                          <div className={cn(
                            "text-xs mb-3",
                            darkMode ? "text-white/40" : "text-gray-400"
                          )}>
                            <div className="flex items-center gap-1 mb-1">
                              <Clock size={12} />
                              Updated: {new Date(template.updatedAt).toLocaleDateString()}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleLoadTemplate(template)}
                              className="flex-1 px-3 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1"
                            >
                              <Upload size={14} />
                              Load
                            </button>
                            <button
                              onClick={() => {
                                setSelectedTemplate(template);
                                setShowPreview(true);
                              }}
                              className={cn(
                                "px-3 py-2 rounded-lg text-xs font-bold transition-colors",
                                darkMode 
                                  ? "bg-white/10 text-white hover:bg-white/20" 
                                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                              )}
                            >
                              Preview
                            </button>
                            <button
                              onClick={() => handleDeleteTemplate(template.id)}
                              className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Save to Library Modal */}
      <AnimatePresence>
        {showSaveModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[210] flex items-center justify-center p-4"
            onClick={() => setShowSaveModal(false)}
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
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Save size={24} className="text-emerald-500" />
                Save to Library
              </h3>

              <div className="space-y-4">
                <div>
                  <label className={cn(
                    "block text-sm font-bold mb-2",
                    darkMode ? "text-white/80" : "text-gray-700"
                  )}>
                    Whiteboard Name
                  </label>
                  <input
                    type="text"
                    value={templateName}
                    onChange={(e) => setTemplateName(e.target.value)}
                    placeholder="e.g., Quadratic Equations"
                    className={cn(
                      "w-full px-4 py-3 rounded-xl outline-none transition-all",
                      darkMode 
                        ? "bg-stone-800 text-white placeholder-white/40" 
                        : "bg-gray-100 text-black placeholder-gray-400"
                    )}
                    autoFocus
                  />
                </div>

                <div>
                  <label className={cn(
                    "block text-sm font-bold mb-2",
                    darkMode ? "text-white/80" : "text-gray-700"
                  )}>
                    Folder
                  </label>
                  <select
                    value={selectedFolder || '4'}
                    onChange={(e) => setSelectedFolder(e.target.value)}
                    className={cn(
                      "w-full px-4 py-3 rounded-xl outline-none transition-all",
                      darkMode 
                        ? "bg-stone-800 text-white" 
                        : "bg-gray-100 text-black"
                    )}
                  >
                    {folders.map((folder) => (
                      <option key={folder.id} value={folder.id}>
                        {folder.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowSaveModal(false)}
                  className={cn(
                    "flex-1 px-4 py-3 rounded-xl font-bold transition-colors",
                    darkMode 
                      ? "bg-white/10 text-white hover:bg-white/20" 
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  )}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveBoard}
                  className="flex-1 px-4 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Check size={18} />
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Folder Modal */}
      <AnimatePresence>
        {showCreateFolderModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[210] flex items-center justify-center p-4"
            onClick={() => setShowCreateFolderModal(false)}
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
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FolderPlus size={24} className="text-emerald-500" />
                Create New Folder
              </h3>

              <div className="space-y-4">
                <div>
                  <label className={cn(
                    "block text-sm font-bold mb-2",
                    darkMode ? "text-white/80" : "text-gray-700"
                  )}>
                    Folder Name
                  </label>
                  <input
                    type="text"
                    value={folderName}
                    onChange={(e) => setFolderName(e.target.value)}
                    placeholder="e.g., Geometry"
                    className={cn(
                      "w-full px-4 py-3 rounded-xl outline-none transition-all",
                      darkMode 
                        ? "bg-stone-800 text-white placeholder-white/40" 
                        : "bg-gray-100 text-black placeholder-gray-400"
                    )}
                    autoFocus
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowCreateFolderModal(false)}
                  className={cn(
                    "flex-1 px-4 py-3 rounded-xl font-bold transition-colors",
                    darkMode 
                      ? "bg-white/10 text-white hover:bg-white/20" 
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  )}
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateFolder}
                  className="flex-1 px-4 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Check size={18} />
                  Create
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview Modal */}
      <AnimatePresence>
        {showPreview && selectedTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[210] flex items-center justify-center p-4"
            onClick={() => setShowPreview(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={cn(
                "w-full max-w-4xl h-[80vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col",
                darkMode ? "bg-stone-900 text-white" : "bg-white text-black"
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b flex items-center justify-between">
                <h3 className="text-xl font-bold">{selectedTemplate.name}</h3>
                <button
                  onClick={() => setShowPreview(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-auto p-4">
                <div className={cn(
                  "w-full h-full min-h-[400px] rounded-xl border-2",
                  darkMode ? "bg-stone-800 border-white/10" : "bg-gray-50 border-gray-200"
                )}>
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-center opacity-50">
                      <FileText size={64} className="mx-auto mb-4" />
                      <p>Preview: {selectedTemplate.lines?.length || 0} elements</p>
                      <p className="text-sm mt-2">
                        Created: {new Date(selectedTemplate.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-4 border-t flex gap-3">
                <button
                  onClick={() => {
                    handleLoadTemplate(selectedTemplate);
                    setShowPreview(false);
                  }}
                  className="flex-1 px-4 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Upload size={18} />
                  Load to Whiteboard
                </button>
                <button
                  onClick={() => setShowPreview(false)}
                  className={cn(
                    "px-6 py-3 rounded-xl font-bold transition-colors",
                    darkMode 
                      ? "bg-white/10 text-white hover:bg-white/20" 
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  )}
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
