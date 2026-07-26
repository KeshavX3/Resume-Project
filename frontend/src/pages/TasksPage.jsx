import React, { useState, useEffect } from 'react';
import {
  CheckSquare, Plus, Search, Filter, Calendar, User, ArrowUpDown
} from 'lucide-react';
import { taskService } from '../services/taskService';
import { projectService } from '../services/projectService';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { PriorityBadge } from '../components/PriorityBadge';
import { StatusBadge } from '../components/StatusBadge';
import { TaskModal } from '../components/TaskModal';

export const TasksPage = () => {
  const { currentWorkspace, members } = useWorkspace();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchTasksData = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const [tData, pData] = await Promise.all([
        taskService.getWorkspaceTasks(currentWorkspace.id, {
          search: search || undefined,
          status_filter: statusFilter || undefined,
          priority_filter: priorityFilter || undefined,
        }),
        projectService.getProjects(currentWorkspace.id),
      ]);
      setTasks(tData);
      setProjects(pData);
    } catch (err) {
      console.error("Error loading tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasksData();
  }, [currentWorkspace, search, statusFilter, priorityFilter]);

  const handleTaskSubmit = async (payload) => {
    try {
      if (editingTask) {
        await taskService.updateTask(editingTask.id, payload);
      } else {
        await taskService.createTask(payload.project_id, payload);
      }
      setIsModalOpen(false);
      setEditingTask(null);
      await fetchTasksData();
    } catch (err) {
      console.error("Error saving task:", err);
    }
  };

  const handleStatusToggle = async (taskId, currentStatus) => {
    const nextStatus = currentStatus === 'Completed' ? 'Todo' : 'Completed';
    try {
      await taskService.updateTaskStatus(taskId, nextStatus);
      await fetchTasksData();
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">All Tasks</h1>
          <p className="text-xs text-slate-400 mt-1">
            Global task backlog across all projects in <span className="text-indigo-400 font-semibold">{currentWorkspace?.name}</span>
          </p>
        </div>
        <button
          onClick={() => {
            setEditingTask(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-xs font-semibold shadow-lg shadow-indigo-500/25 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500 placeholder-slate-600"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="Review">Review</option>
          <option value="Completed">Completed</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Urgent">Urgent</option>
        </select>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 text-sm">Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl border border-slate-800 text-center">
          <CheckSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-white">No tasks found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search filters or create a new task.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              onClick={() => {
                setEditingTask(task);
                setIsModalOpen(true);
              }}
              className="glass-panel p-4 rounded-xl border border-slate-800/80 hover:border-indigo-500/40 cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={task.status === 'Completed'}
                  onChange={(e) => {
                    e.stopPropagation();
                    handleStatusToggle(task.id, task.status);
                  }}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0 cursor-pointer shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider">
                      {task.project_name}
                    </span>
                  </div>
                  <p className={`text-xs font-semibold ${task.status === 'Completed' ? 'line-through text-slate-500' : 'text-white group-hover:text-indigo-300'} transition-colors mt-0.5 truncate`}>
                    {task.title}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                {task.due_date && (
                  <div className="flex items-center gap-1 text-[11px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    <Calendar className="w-3 h-3 text-slate-500" />
                    {new Date(task.due_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </div>
                )}

                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />

                {task.assignee ? (
                  <img
                    src={task.assignee.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${task.assignee.full_name}`}
                    alt={task.assignee.full_name}
                    title={task.assignee.full_name}
                    className="w-6 h-6 rounded-full border border-slate-700 object-cover"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500">
                    <User className="w-3 h-3" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleTaskSubmit}
        task={editingTask}
        projects={projects}
      />
    </div>
  );
};
