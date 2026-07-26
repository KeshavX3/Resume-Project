import React, { useState, useEffect } from 'react';
import { Search, FolderKanban, CheckSquare, User, X, ArrowRight } from 'lucide-react';
import { searchService } from '../services/searchService';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { useNavigate } from 'react-router-dom';

export const CommandKSearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const { currentWorkspace } = useWorkspace();
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        onClose(prev => !prev);
      }
      if (e.key === 'Escape' && isOpen) {
        onClose(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query.trim() || !currentWorkspace) {
        setResults([]);
        return;
      }
      try {
        setLoading(true);
        const data = await searchService.search(query, currentWorkspace.id);
        setResults(data);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchResults, 200);
    return () => clearTimeout(timer);
  }, [query, currentWorkspace]);

  if (!isOpen) return null;

  const handleSelect = (item) => {
    navigate(item.link);
    onClose(false);
    setQuery('');
  };

  const getItemIcon = (type) => {
    switch (type) {
      case 'project':
        return <FolderKanban className="w-4 h-4 text-indigo-400" />;
      case 'task':
        return <CheckSquare className="w-4 h-4 text-blue-400" />;
      case 'member':
        return <User className="w-4 h-4 text-emerald-400" />;
      default:
        return <Search className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-xl glass-panel rounded-2xl border border-slate-800 shadow-2xl overflow-hidden animate-modal">
        {/* Search Bar Input */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-800/80 gap-3">
          <Search className="w-5 h-5 text-indigo-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, tasks, members... (Esc to close)"
            className="w-full bg-transparent text-white placeholder-slate-500 text-sm focus:outline-none"
            autoFocus
          />
          <button onClick={() => onClose(false)} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Stream */}
        <div className="max-h-96 overflow-y-auto p-2">
          {loading ? (
            <div className="p-8 text-center text-slate-500 text-sm">Searching workspace...</div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">
              {query ? 'No matching projects, tasks or members found.' : 'Type a query to search across your workspace'}
            </div>
          ) : (
            results.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                onClick={() => handleSelect(item)}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-indigo-950/30 hover:border-indigo-500/30 border border-transparent cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                    {getItemIcon(item.type)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white group-hover:text-indigo-300 transition-colors">
                      {item.title}
                    </p>
                    {item.subtitle && (
                      <p className="text-xs text-slate-400 mt-0.5">{item.subtitle}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-500 px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                    {item.type}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-0.5" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Shortcut Hint */}
        <div className="flex items-center justify-between px-4 py-2 bg-slate-950/60 border-t border-slate-800/80 text-xs text-slate-500">
          <span>Search in {currentWorkspace?.name || 'Workspace'}</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">Ctrl</kbd>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">K</kbd>
          </span>
        </div>
      </div>
    </div>
  );
};
