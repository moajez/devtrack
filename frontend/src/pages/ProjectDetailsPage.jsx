import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Edit3,
  Trash2,
  Calendar,
  Bug,
  CheckCircle2,
  Clock,
  Circle,
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { extractApiError, formatShortDate } from '../utils/formatters';
import KanbanBoard from '../components/KanbanBoard';
import ProjectModal from '../components/ProjectModal';
import TaskModal from '../components/TaskModal';
import TaskDetailModal from '../components/TaskDetailModal';
import ConfirmModal from '../components/ConfirmModal';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editProjectOpen, setEditProjectOpen] = useState(false);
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

  const loadProject = useCallback(async () => {
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data.project);
      setTasks(data.tasks || []);
    } catch (err) {
      showToast(extractApiError(err, 'Project not found'), 'error');
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, showToast]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Todo' : 'Completed';
    try {
      await api.put(`/tasks/${task._id}`, { status: nextStatus });
      showToast(`Task marked as ${nextStatus}`);
      loadProject();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete.item) return;
    setConfirmDelete((prev) => ({ ...prev, loading: true }));
    try {
      if (confirmDelete.type === 'project') {
        await api.delete(`/projects/${project._id}`);
        showToast('Project deleted');
        navigate('/projects');
        return;
      }
      await api.delete(`/tasks/${confirmDelete.item._id}`);
      showToast('Task deleted');
      setConfirmDelete({ open: false, type: null, item: null, loading: false });
      loadProject();
    } catch (err) {
      showToast(extractApiError(err), 'error');
      setConfirmDelete((prev) => ({ ...prev, loading: false }));
    }
  };

  if (loading) {
    return <div className="h-64 bg-slate-200/70 rounded-2xl animate-pulse" />;
  }

  if (!project) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#635BFF]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditProjectOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Project</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setConfirmDelete({ open: true, type: 'project', item: project, loading: false })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-600 hover:bg-rose-100 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Project Summary Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                style={{ backgroundColor: project.color || '#635BFF' }}
                className="w-3 h-3 rounded-full"
              />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {project.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-[#635BFF]">
                {project.status}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <Calendar className="w-3.5 h-3.5" />
                Due {formatShortDate(project.dueDate)}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
            <p className="text-sm text-slate-600">{project.description}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setTaskModal({ open: true, task: null, defaultStatus: 'Todo' })
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#635BFF] to-[#7C69FF] text-white text-sm font-semibold shadow-sm hover:opacity-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task / Issue</span>
            </button>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-5 gap-4 items-center">
          <div className="flex items-center gap-2 text-xs">
            <Circle className="w-4 h-4 text-slate-400" />
            <span className="text-slate-500">Todo:</span>
            <span className="font-bold text-slate-900">{project.todoCount}</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Clock className="w-4 h-4 text-blue-500" />
            <span className="text-slate-500">In Progress:</span>
            <span className="font-bold text-slate-900">{project.inProgressCount}</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span className="text-slate-500">Completed:</span>
            <span className="font-bold text-slate-900">{project.completedCount}</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Bug className="w-4 h-4 text-rose-500" />
            <span className="text-slate-500">Bugs:</span>
            <span className="font-bold text-slate-900">{project.bugCount}</span>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-500">Progress</span>
              <span className="font-bold text-slate-900">{project.progress}%</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                style={{
                  width: `${project.progress}%`,
                  backgroundColor: project.color || '#635BFF',
                }}
                className="h-full rounded-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Project Kanban Board */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Project Task Board</h2>
        <KanbanBoard
          tasks={tasks}
          onQuickAdd={(status) =>
            setTaskModal({ open: true, task: null, defaultStatus: status })
          }
          onSelectTask={(task) => setDetailModal({ open: true, taskId: task._id })}
          onToggleComplete={handleToggleComplete}
        />
      </div>

      <ProjectModal
        open={editProjectOpen}
        project={project}
        onClose={() => setEditProjectOpen(false)}
        onSaved={loadProject}
      />

      <TaskModal
        open={taskModal.open}
        task={taskModal.task}
        projects={[project]}
        defaultProjectId={project._id}
        defaultStatus={taskModal.defaultStatus}
        onClose={() => setTaskModal({ open: false, task: null, defaultStatus: 'Todo' })}
        onSaved={loadProject}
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
        onTaskUpdated={loadProject}
      />

      <ConfirmModal
        open={confirmDelete.open}
        title={confirmDelete.type === 'project' ? 'Delete Project?' : 'Delete Task?'}
        message={
          confirmDelete.type === 'project'
            ? `Are you sure you want to delete "${project.name}" and all its tasks?`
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
