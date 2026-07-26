import React, { useState, useEffect } from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import { Columns, Plus, Filter, Search } from 'lucide-react';
import { taskService } from '../services/taskService';
import { projectService } from '../services/projectService';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { KanbanColumn } from '../components/KanbanColumn';
import { TaskModal } from '../components/TaskModal';

const COLUMNS = ['Todo', 'In Progress', 'Review', 'Completed'];

export const KanbanPage = () => {
  const { currentWorkspace } = useWorkspace();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultColumnStatus, setDefaultColumnStatus] = useState('Todo');

  const fetchKanbanData = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const projs = await projectService.getProjects(currentWorkspace.id);
      setProjects(projs);

      let tData = [];
      if (selectedProjectId) {
        tData = await taskService.getProjectTasks(selectedProjectId);
      } else {
        tData = await taskService.getWorkspaceTasks(currentWorkspace.id);
      }
      setTasks(tData);
    } catch (err) {
      console.error("Error loading Kanban tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKanbanData();
  }, [currentWorkspace, selectedProjectId]);

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const taskId = parseInt(draggableId);
    const newStatus = destination.droppableId;

    // Optimistic UI Update
    setTasks(prevTasks =>
      prevTasks.map(t => (t.id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      await taskService.updateTaskStatus(taskId, newStatus);
    } catch (err) {
      console.error("Failed to persist dragged task status:", err);
      fetchKanbanData(); // Revert back on error
    }
  };

  const handleTaskSubmit = async (payload) => {
    try {
      if (editingTask) {
        await taskService.updateTask(editingTask.id, payload);
      } else {
        await taskService.createTask(payload.project_id, payload);
      }
      setIsModalOpen(false);
      setEditingTask(null);
      await fetchKanbanData();
    } catch (err) {
      console.error("Error saving task:", err);
    }
  };

  const handleAddTaskToColumn = (columnId) => {
    setDefaultColumnStatus(columnId);
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in flex flex-col h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Columns className="w-6 h-6 text-indigo-400" />
            Interactive Kanban Board
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Drag and drop tasks between columns to update status instantly
          </p>
        </div>

        {/* Project Selector Filter */}
        <div className="flex items-center gap-3">
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Workspace Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => handleAddTaskToColumn('Todo')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-xs font-semibold shadow-lg shadow-indigo-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Board Canvas */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 text-sm">Loading Kanban Board...</div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-5 overflow-x-auto pb-4 pt-1 items-start min-h-[calc(100vh-220px)]">
            {COLUMNS.map((colId) => {
              const colTasks = tasks.filter((t) => t.status === colId);
              return (
                <KanbanColumn
                  key={colId}
                  columnId={colId}
                  tasks={colTasks}
                  onEditTask={handleEditTask}
                  onAddTask={handleAddTaskToColumn}
                />
              );
            })}
          </div>
        </DragDropContext>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleTaskSubmit}
        task={editingTask ? editingTask : { status: defaultColumnStatus }}
        projects={projects}
      />
    </div>
  );
};
