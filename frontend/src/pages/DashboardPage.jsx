import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Folder,
  Check,
  Clock,
  CheckCheck,
  Plus,
  ArrowRight,
  MoreVertical,
  Laptop,
  Bot,
  Smartphone,
  Server,
  Cloud,
  Layers,
  ListTodo,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/formatters';
import StatCard from '../components/StatCard';
import QuickStatsCard from '../components/QuickStatsCard';
import KanbanBoard from '../components/KanbanBoard';
import ProjectModal from '../components/ProjectModal';
import TaskModal from '../components/TaskModal';
import TaskDetailModal from '../components/TaskDetailModal';
import ConfirmModal from '../components/ConfirmModal';

const categoryIcon = (category) => {
  switch (category) {
    case 'AI / ML':
      return Bot;
    case 'Mobile':
      return Smartphone;
    case 'Backend':
      return Server;
    case 'DevOps':
      return Cloud;
    case 'Web':
      return Laptop;
    default:
      return Layers;
  }
};

const pillColors = [
  'bg-indigo-50 text-indigo-700',
  'bg-purple-50 text-purple-700',
  'bg-emerald-50 text-emerald-700',
];

export default function DashboardPage({ globalSearch = '' }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    todoTasks: 0,
    inProgressTasks: 0,
    completedTasks: 0,
    completionRate: 0,
  });
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedProjectFilter, setSelectedProjectFilter] = useState('All');
  const [menuOpenId, setMenuOpenId] = useState(null);

  const [projectModal, setProjectModal] = useState({ open: false, project: null });
  const [taskModal, setTaskModal] = useState({
    open: false,
    task: null,
    defaultStatus: 'Todo',
  });
  const [detailModal, setDetailModal] = useState({ open: false, taskId: null });
  const [confirmDelete, setConfirmDelete] = useState({
    open: false,
    type: null,
    item: null,
    loading: false,
  });

  const fetchDashboard = useCallback(async () => {
    try {
      const { data } = await api.get('/dashboard');
      setStats(data.stats);
      setProjects(data.projects);
      setTasks(data.tasks);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load dashboard'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchDashboard();
    const handler = () => fetchDashboard();
    window.addEventListener('devtrack:refresh', handler);
    return () => window.removeEventListener('devtrack:refresh', handler);
  }, [fetchDashboard]);

  const filteredProjects = useMemo(() => {
    if (!globalSearch.trim()) return projects;
    const q = globalSearch.toLowerCase();
    return projects.filter(
      (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }, [projects, globalSearch]);

  const boardTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesProject =
        selectedProjectFilter === 'All' || String(t.project?._id) === selectedProjectFilter;
      const matchesSearch =
        !globalSearch.trim() ||
        t.title.toLowerCase().includes(globalSearch.toLowerCase()) ||
        (t.description || '').toLowerCase().includes(globalSearch.toLowerCase());
      return matchesProject && matchesSearch;
    });
  }, [tasks, selectedProjectFilter, globalSearch]);

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Todo' : 'Completed';
    try {
      await api.put(`/tasks/${task._id}`, { status: nextStatus });
      showToast(`Moved "${task.title}" to ${nextStatus}`);
      fetchDashboard();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete.item) return;
    setConfirmDelete((prev) => ({ ...prev, loading: true }));
    try {
      if (confirmDelete.type === 'project') {
        await api.delete(`/projects/${confirmDelete.item._id}`);
        showToast('Project deleted');
      } else {
        await api.delete(`/tasks/${confirmDelete.item._id}`);
        showToast('Task deleted');
      }
      setConfirmDelete({ open: false, type: null, item: null, loading: false });
      fetchDashboard();
    } catch (err) {
      showToast(extractApiError(err), 'error');
      setConfirmDelete((prev) => ({ ...prev, loading: false }));
    }
  };

  const firstName = user?.name?.split(' ')[0] || 'Developer';

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 bg-slate-200/70 rounded-2xl w-1/3" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-slate-200/70 rounded-2xl" />
          ))}
        </div>
        <div className="h-72 bg-slate-200/70 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back, {firstName}! 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Let&apos;s track your projects and get things done.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setProjectModal({ open: true, project: null })}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#635BFF] to-[#7C69FF] text-white text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Project</span>
        </button>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Projects" value={stats.totalProjects} icon={Folder} theme="blue" />
        <StatCard title="Total Tasks" value={stats.totalTasks} icon={Check} theme="green" />
        <StatCard
          title="In Progress"
          value={stats.inProgressTasks}
          icon={Clock}
          theme="amber"
        />
        <StatCard
          title="Completed"
          value={stats.completedTasks}
          icon={CheckCheck}
          theme="purple"
        />
      </div>

      {/* Middle Row: My Projects + Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* My Projects Panel */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-[#635BFF] flex items-center justify-center">
                <Folder className="w-4 h-4" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">My Projects</h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#635BFF] hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl">
              <p className="text-sm font-medium text-slate-600">No projects found</p>
              <p className="text-xs text-slate-400 mt-1">
                Create a project to organize tasks and track completion.
              </p>
              <button
                type="button"
                onClick={() => setProjectModal({ open: true, project: null })}
                className="mt-4 px-4 py-2 rounded-xl bg-[#635BFF] text-white text-xs font-semibold cursor-pointer"
              >
                + Create Project
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredProjects.slice(0, 4).map((project, idx) => {
                const Icon = categoryIcon(project.category);
                const progressColor =
                  project.progress >= 70
                    ? '#22C55E'
                    : project.progress >= 40
                      ? '#3B82F6'
                      : '#635BFF';

                return (
                  <div
                    key={project._id}
                    onClick={() => navigate(`/projects/${project._id}`)}
                    className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div
                        style={{
                          background: `linear-gradient(135deg, ${project.color || '#635BFF'}, #1E1B4B)`,
                        }}
                        className="w-16 h-11 rounded-xl text-white flex items-center justify-center shrink-0 shadow-xs"
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-slate-900 truncate">
                          {project.name}
                        </h3>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {project.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          pillColors[idx % pillColors.length]
                        }`}
                      >
                        {project.taskCount} {project.taskCount === 1 ? 'task' : 'tasks'}
                      </span>

                      <div className="flex items-center gap-2.5 w-32">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            style={{
                              width: `${project.progress}%`,
                              backgroundColor: progressColor,
                            }}
                            className="h-full rounded-full transition-all duration-300"
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-700 w-8 text-right">
                          {project.progress}%
                        </span>
                      </div>

                      <div
                        className="relative"
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setMenuOpenId(menuOpenId === project._id ? null : project._id)
                          }
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                          aria-label="Project options"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {menuOpenId === project._id && (
                          <div className="absolute right-0 mt-1 w-36 bg-white rounded-xl border border-slate-200 shadow-lg py-1 z-20 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                navigate(`/projects/${project._id}`);
                              }}
                              className="w-full text-left px-3 py-2 hover:bg-slate-50 text-slate-700 font-medium cursor-pointer"
                            >
                              View Details
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                setProjectModal({ open: true, project });
                              }}
                              className="w-full text-left px-3 py-2 hover:bg-slate-50 text-slate-700 font-medium cursor-pointer"
                            >
                              Edit Project
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                setConfirmDelete({
                                  open: true,
                                  type: 'project',
                                  item: project,
                                  loading: false,
                                });
                              }}
                              className="w-full text-left px-3 py-2 hover:bg-rose-50 text-rose-600 font-medium cursor-pointer"
                            >
                              Delete Project
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Stats Ring Panel */}
        <div className="lg:col-span-4">
          <QuickStatsCard stats={stats} />
        </div>
      </div>

      {/* Bottom Row: Task Board */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-[#635BFF] flex items-center justify-center">
              <ListTodo className="w-4 h-4" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">Task Board</h2>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={selectedProjectFilter}
              onChange={(e) => setSelectedProjectFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#635BFF]"
            >
              <option value="All">All Projects</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                setTaskModal({ open: true, task: null, defaultStatus: 'Todo' })
              }
              disabled={projects.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#635BFF] text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>
        </div>

        <KanbanBoard
          tasks={boardTasks}
          onQuickAdd={(status) =>
            setTaskModal({ open: true, task: null, defaultStatus: status })
          }
          onSelectTask={(task) => setDetailModal({ open: true, taskId: task._id })}
          onToggleComplete={handleToggleComplete}
        />
      </div>

      {/* Modals */}
      <ProjectModal
        open={projectModal.open}
        project={projectModal.project}
        onClose={() => setProjectModal({ open: false, project: null })}
        onSaved={fetchDashboard}
      />

      <TaskModal
        open={taskModal.open}
        task={taskModal.task}
        projects={projects}
        defaultProjectId={
          selectedProjectFilter !== 'All' ? selectedProjectFilter : projects[0]?._id
        }
        defaultStatus={taskModal.defaultStatus}
        onClose={() => setTaskModal({ open: false, task: null, defaultStatus: 'Todo' })}
        onSaved={fetchDashboard}
      />

      <TaskDetailModal
        open={detailModal.open}
        taskId={detailModal.taskId}
        onClose={() => setDetailModal({ open: false, taskId: null })}
        onEditTask={(task) =>
          setTaskModal({ open: true, task, defaultStatus: task.status })
        }
        onDeleteTask={(task) =>
          setConfirmDelete({ open: true, type: 'task', item: task, loading: false })
        }
        onTaskUpdated={fetchDashboard}
      />

      <ConfirmModal
        open={confirmDelete.open}
        title={confirmDelete.type === 'project' ? 'Delete Project?' : 'Delete Task?'}
        message={
          confirmDelete.type === 'project'
            ? `Deleting "${confirmDelete.item?.name}" will also permanently remove all tasks and comments inside it.`
            : `Are you sure you want to delete "${confirmDelete.item?.title}"?`
        }
        loading={confirmDelete.loading}
        onCancel={() =>
          setConfirmDelete({ open: false, type: null, item: null, loading: false })
        }
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
