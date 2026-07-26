import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FolderKanban, Plus, Calendar, CheckSquare, Users, Edit3,
  ArrowLeft, CheckCircle2, Clock, AlertCircle
} from 'lucide-react';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import { workspaceService } from '../services/workspaceService';
import { PriorityBadge } from '../components/PriorityBadge';
import { StatusBadge } from '../components/StatusBadge';
import { TaskModal } from '../components/TaskModal';
import { ProjectModal } from '../components/ProjectModal';

export const ProjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState('tasks');
  const [loading, setLoading] = useState(true);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      const pData = await projectService.getProject(id);
      setProject(pData);

      const tData = await taskService.getProjectTasks(id);
      setTasks(tData);
    } catch (err) {
      console.error("Error loading project detail:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const handleTaskSubmit = async (payload) => {
    try {
      if (editingTask) {
        await taskService.updateTask(editingTask.id, payload);
      } else {
        await taskService.createTask(id, payload);
      }
      setIsTaskModalOpen(false);
      setEditingTask(null);
      await fetchProjectDetails();
    } catch (err) {
      console.error("Error saving task:", err);
    }
  };

  const handleProjectUpdate = async (payload) => {
    try {
      await projectService.updateProject(id, payload);
      setIsProjectModalOpen(false);
      await fetchProjectDetails();
    } catch (err) {
      console.error("Error updating project:", err);
    }
  };

  const handleTaskStatusChange = async (taskId, newStatus) => {
    try {
      await taskService.updateTaskStatus(taskId, newStatus);
      await fetchProjectDetails();
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-500 text-sm">Loading project...</div>;
  }

  if (!project) {
    return (
      <div className="p-12 text-center text-slate-400">
        Project not found or deleted.{' '}
        <button onClick={() => navigate('/projects')} className="text-indigo-400 underline">
          Back to projects
        </button>
      </div>
    );
  }

  const progress = project.task_count > 0 ? Math.round((project.completed_task_count / project.task_count) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back Button & Header */}
      <div>
        <button
          onClick={() => navigate('/projects')}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </button>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 glass-panel p-6 rounded-2xl border border-slate-800">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <FolderKanban className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-white tracking-tight">{project.name}</h1>
                <StatusBadge status={project.status} />
                <PriorityBadge priority={project.priority} />
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                {project.description || 'No description provided'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => setIsProjectModalOpen(true)}
              className="px-3.5 py-2 rounded-xl glass-panel hover:bg-slate-800 text-xs font-medium text-slate-300 border border-slate-800 flex items-center gap-1.5 transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Project
            </button>
            <button
              onClick={() => {
                setEditingTask(null);
                setIsTaskModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-xs font-semibold shadow-lg shadow-indigo-500/25 flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 text-xs font-medium space-x-6">
        <button
          onClick={() => setActiveTab('tasks')}
          className={`pb-3 transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === 'tasks'
              ? 'border-indigo-500 text-indigo-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          Tasks ({tasks.length})
        </button>

        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === 'overview'
              ? 'border-indigo-500 text-indigo-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FolderKanban className="w-4 h-4" />
          Overview & Metrics
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'tasks' && (
        <div className="space-y-3">
          {tasks.length === 0 ? (
            <div className="glass-panel p-8 text-center text-slate-500 text-xs rounded-2xl border border-slate-800">
              No tasks in this project yet. Click "Add Task" to create one.
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => {
                  setEditingTask(task);
                  setIsTaskModalOpen(true);
                }}
                className="glass-panel p-4 rounded-xl border border-slate-800/80 hover:border-indigo-500/40 cursor-pointer transition-all flex items-center justify-between gap-4 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={task.status === 'Completed'}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleTaskStatusChange(task.id, e.target.checked ? 'Completed' : 'Todo');
                    }}
                    className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <p className={`text-xs font-semibold ${task.status === 'Completed' ? 'line-through text-slate-500' : 'text-white group-hover:text-indigo-300'} transition-colors`}>
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-[11px] text-slate-400 truncate max-w-lg mt-0.5">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={task.status} />
                  <PriorityBadge priority={task.priority} />
                  {task.assignee && (
                    <img
                      src={task.assignee.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${task.assignee.full_name}`}
                      alt={task.assignee.full_name}
                      title={task.assignee.full_name}
                      className="w-6 h-6 rounded-full border border-slate-700 object-cover"
                    />
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-semibold text-white">Project Progress</h3>
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Task Completion</span>
                <span className="font-semibold text-white">{progress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs pt-2">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-500">Total Tasks</span>
                <p className="text-lg font-bold text-white mt-1">{project.task_count}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-500">Completed</span>
                <p className="text-lg font-bold text-emerald-400 mt-1">{project.completed_task_count}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <h3 className="text-sm font-semibold text-white">Project Attributes</h3>
            <div className="text-xs space-y-2 text-slate-400">
              <div className="flex justify-between py-1.5 border-b border-slate-800">
                <span>Deadline</span>
                <span className="text-white font-medium">
                  {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'None'}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800">
                <span>Created Date</span>
                <span className="text-white font-medium">
                  {new Date(project.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleTaskSubmit}
        task={editingTask}
        projects={[project]}
      />

      {/* Project Edit Modal */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onSubmit={handleProjectUpdate}
        project={project}
      />
    </div>
  );
};
