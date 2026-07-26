import React, { createContext, useContext, useState, useEffect } from 'react';
import { workspaceService } from '../services/workspaceService';
import { useAuth } from './AuthContext';

const WorkspaceContext = createContext();

export const WorkspaceProvider = ({ children }) => {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [currentWorkspace, setCurrentWorkspace] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWorkspaces = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const wsList = await workspaceService.getWorkspaces();
      setWorkspaces(wsList);
      if (wsList.length > 0) {
        // Restore last selected workspace or select first
        const savedWsId = localStorage.getItem('devsync_active_ws');
        const active = wsList.find(w => w.id === parseInt(savedWsId)) || wsList[0];
        setCurrentWorkspace(active);
        localStorage.setItem('devsync_active_ws', active.id);
      } else {
        setCurrentWorkspace(null);
      }
    } catch (err) {
      console.error("Error loading workspaces:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchWorkspaces();
    } else {
      setWorkspaces([]);
      setCurrentWorkspace(null);
      setMembers([]);
      setLoading(false);
    }
  }, [user]);

  // Fetch members whenever current workspace changes
  useEffect(() => {
    const loadMembers = async () => {
      if (currentWorkspace) {
        try {
          const mList = await workspaceService.getMembers(currentWorkspace.id);
          setMembers(mList);
        } catch (err) {
          console.error("Error loading workspace members:", err);
        }
      }
    };
    loadMembers();
  }, [currentWorkspace]);

  const selectWorkspace = (ws) => {
    setCurrentWorkspace(ws);
    localStorage.setItem('devsync_active_ws', ws.id);
  };

  const refreshWorkspaces = async () => {
    await fetchWorkspaces();
  };

  return (
    <WorkspaceContext.Provider value={{
      workspaces,
      currentWorkspace,
      selectWorkspace,
      members,
      loading,
      refreshWorkspaces
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => useContext(WorkspaceContext);
