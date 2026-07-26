import React, { useState, useEffect } from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import {
  Layers, FolderKanban, CheckSquare, CheckCircle2, Clock,
  TrendingUp, Calendar, Activity, ArrowUpRight
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { projectService } from '../services/projectService';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { useNavigate } from 'react-router-dom';

const STATUS_COLORS = {
  Todo: '#64748B',
  'In Progress': '#3B82F6',
  Review: '#F59E0B',
  Completed: '#10B981',
};

const PRIORITY_COLORS = {
  Low: '#10B981',
  Medium: '#3B82F6',
  High: '#F97316',
  Urgent: '#EF4444',
};

export const DashboardPage = () => {
  const { currentWorkspace } = useWorkspace();
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!currentWorkspace) return;
      try {
        setLoading(true);
        const [statsData, actData, projData] = await Promise.all([
          dashboardService.getStats(currentWorkspace.id),
          dashboardService.getActivities(currentWorkspace.id, 10),
          projectService.getProjects(currentWorkspace.id),
        ]);
        setStats(statsData);
        setActivities(actData);
        setProjects(projData);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [currentWorkspace]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500 text-sm">
        Loading dashboard metrics...
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Executive Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time analytics and activity stream for <span className="text-indigo-400 font-semibold">{currentWorkspace?.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/kanban')}
            className="px-4 py-2 rounded-xl glass-panel hover:bg-slate-800 text-xs font-semibold text-white border border-slate-800 flex items-center gap-2 transition-all"
          >
            <span>Kanban Board</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Top 5 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Workspaces</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white mt-3">{stats?.total_workspaces || 1}</p>
          <p className="text-[11px] text-slate-500 mt-1">Active team environments</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Active Projects</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white mt-3">{stats?.total_projects || 0}</p>
          <p className="text-[11px] text-slate-500 mt-1">Total trackable initiatives</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Tasks</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <CheckSquare className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white mt-3">{stats?.total_tasks || 0}</p>
          <p className="text-[11px] text-slate-500 mt-1">All project backlog items</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Completed Tasks</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white mt-3">{stats?.completed_tasks || 0}</p>
          <p className="text-[11px] text-emerald-400 mt-1">{stats?.productivity_rate || 0}% completion rate</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Pending Tasks</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white mt-3">{stats?.pending_tasks || 0}</p>
          <p className="text-[11px] text-slate-500 mt-1">Requires team attention</p>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Distribution Donut Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              Task Status Distribution
            </h3>
          </div>
          {stats?.status_distribution?.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.status_distribution}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                  >
                    {stats.status_distribution.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#8884d8'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111726', borderColor: '#1E293B', borderRadius: '12px', color: '#FFF' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500 text-xs">
              No tasks available to visualize
            </div>
          )}
        </div>

        {/* Task Priority Breakdown Bar Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-400" />
              Tasks by Priority Level
            </h3>
          </div>
          {stats?.priority_distribution?.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.priority_distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="priority" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111726', borderColor: '#1E293B', borderRadius: '12px', color: '#FFF' }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {stats.priority_distribution.map((entry) => (
                      <Cell key={entry.priority} fill={PRIORITY_COLORS[entry.priority] || '#6366F1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500 text-xs">
              No priority data available
            </div>
          )}
        </div>
      </div>

      {/* Activity Stream & Upcoming Deadlines Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity Stream */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" />
              Recent Workspace Activity
            </h3>
          </div>
          <div className="space-y-3">
            {activities.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-xs">No recent activity logged</div>
            ) : (
              activities.map((act) => (
                <div key={act.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/50 border border-slate-800/60">
                  <img
                    src={act.user?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${act.user?.full_name}`}
                    alt={act.user?.full_name}
                    className="w-7 h-7 rounded-full border border-slate-700 object-cover mt-0.5"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-300">
                      <span className="font-semibold text-white">{act.user?.full_name}</span>{' '}
                      <span className="text-indigo-400">{act.action}</span>
                    </p>
                    {act.details && <p className="text-[11px] text-slate-400 mt-0.5">{act.details}</p>}
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0">
                    {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Active Projects List */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-400" />
              Active Projects
            </h3>
            <button
              onClick={() => navigate('/projects')}
              className="text-xs text-indigo-400 hover:underline"
            >
              View all
            </button>
          </div>
          <div className="space-y-3">
            {projects.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-xs">No active projects</div>
            ) : (
              projects.slice(0, 5).map((p) => (
                <div
                  key={p.id}
                  onClick={() => navigate(`/projects/${p.id}`)}
                  className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-indigo-500/40 cursor-pointer transition-all group"
                >
                  <p className="text-xs font-semibold text-white group-hover:text-indigo-300 transition-colors truncate">
                    {p.name}
                  </p>
                  <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400">
                    <span>{p.task_count || 0} tasks ({p.completed_task_count || 0} done)</span>
                    <span className="text-indigo-400 font-medium">{p.status}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
