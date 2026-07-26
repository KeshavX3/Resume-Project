import React, { useState } from 'react';
import { Search, Plus, Layers, User, LogOut, Settings, ChevronDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { NotificationsPopover } from './NotificationsPopover';
import { useNavigate } from 'react-router-dom';

export const Navbar = ({ onOpenSearch, onOpenTaskModal, onOpenWorkspaceModal }) => {
  const { user, logout } = useAuth();
  const { currentWorkspace, workspaces, selectWorkspace } = useWorkspace();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showWsMenu, setShowWsMenu] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="h-16 border-b border-slate-800/80 bg-[#0B0F17]/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Workspace Switcher & Context Title */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <button
            onClick={() => setShowWsMenu(!showWsMenu)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl glass-panel hover:bg-slate-800/60 border border-slate-800 transition-all text-left"
          >
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
              {currentWorkspace?.name ? currentWorkspace.name.charAt(0).toUpperCase() : 'D'}
            </div>
            <div>
              <p className="text-xs font-semibold text-white leading-none">
                {currentWorkspace?.name || 'Select Workspace'}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {currentWorkspace?.member_count || 1} members
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
          </button>

          {showWsMenu && (
            <div className="absolute left-0 mt-2 w-64 glass-panel rounded-xl shadow-2xl border border-slate-800 p-2 z-50 animate-modal">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 px-2 py-1">
                Workspaces
              </div>
              <div className="space-y-1 my-1 max-h-48 overflow-y-auto">
                {workspaces.map((ws) => (
                  <button
                    key={ws.id}
                    onClick={() => {
                      selectWorkspace(ws);
                      setShowWsMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                      currentWorkspace?.id === ws.id
                        ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                        : 'text-slate-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <span>{ws.name}</span>
                    <span className="text-[10px] text-slate-500">{ws.member_count} members</span>
                  </button>
                ))}
              </div>
              <div className="pt-2 border-t border-slate-800/80">
                <button
                  onClick={() => {
                    setShowWsMenu(false);
                    onOpenWorkspaceModal();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-indigo-400 hover:bg-indigo-500/10 flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create New Workspace
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Center Command K Search Input Trigger */}
      <button
        onClick={onOpenSearch}
        className="hidden md:flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-slate-400 text-xs w-96 transition-all group shadow-inner"
      >
        <Search className="w-4 h-4 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
        <span className="flex-1 text-left">Search projects, tasks, members...</span>
        <span className="flex items-center gap-1 font-mono text-[10px] text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
          Ctrl K
        </span>
      </button>

      {/* Right Action Icons & User Dropdown */}
      <div className="flex items-center gap-3">
        {/* Quick Add Task Button */}
        <button
          onClick={onOpenTaskModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Task</span>
        </button>

        {/* Notifications Popover */}
        <NotificationsPopover />

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-800/60 transition-colors"
          >
            <img
              src={user?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.full_name}`}
              alt={user?.full_name}
              className="w-8 h-8 rounded-full border border-slate-700 object-cover"
            />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 glass-panel rounded-xl shadow-2xl border border-slate-800 p-2 z-50 animate-modal">
              <div className="px-3 py-2 border-b border-slate-800/80 mb-1">
                <p className="text-xs font-semibold text-white truncate">{user?.full_name}</p>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">{user?.email}</p>
              </div>

              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/profile');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800/60 transition-colors"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                Account Settings
              </button>

              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  logout();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition-colors mt-1"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
