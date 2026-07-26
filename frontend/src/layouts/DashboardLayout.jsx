import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { CommandKSearchModal } from '../components/CommandKSearchModal';
import { TaskModal } from '../components/TaskModal';
import { WorkspaceModal } from '../components/WorkspaceModal';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import { workspaceService } from '../services/workspaceService';
import { useWorkspace } from '../contexts/WorkspaceContext';

export const DashboardLayout = () => {
  const { currentWorkspace, refreshWorkspaces } = useWorkspace();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [workspaceProjects, setWorkspaceProjects] = useState([]);

  const handleOpenTaskModal = async () => {
    if (currentWorkspace) {
      try {
        const projs = await projectService.getProjects(currentWorkspace.id);
        setWorkspaceProjects(projs);
      } catch (err) {
        console.error("Failed to load workspace projects:", err);
      }
    }
    setIsTaskModalOpen(true);
  };

  const handleCreateTask = async (taskPayload) => {
    try {
      await taskService.createTask(taskPayload.project_id, taskPayload);
      setIsTaskModalOpen(false);
      window.location.reload(); // Refresh current view
    } catch (err) {
      console.error("Error creating task:", err);
    }
  };

  const handleCreateWorkspace = async (wsData) => {
    try {
      await workspaceService.createWorkspace(wsData);
      setIsWorkspaceModalOpen(false);
      await refreshWorkspaces();
    } catch (err) {
      console.error("Error creating workspace:", err);
    }
  };

  return (
    <div className="flex h-screen bg-[#0B0F17] text-white overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenTaskModal={handleOpenTaskModal}
          onOpenWorkspaceModal={() => setIsWorkspaceModalOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#0B0F17]">
          <Outlet />
        </main>
      </div>

      {/* Global Command K Search Modal */}
      <CommandKSearchModal
        isOpen={isSearchOpen}
        onClose={setIsSearchOpen}
      />

      {/* Global Create Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleCreateTask}
        projects={workspaceProjects}
      />

      {/* Global Workspace Modal */}
      <WorkspaceModal
        isOpen={isWorkspaceModalOpen}
        onClose={() => setIsWorkspaceModalOpen(false)}
        onSubmit={handleCreateWorkspace}
      />
    </div>
  );
};
