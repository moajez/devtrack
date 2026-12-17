import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  FolderKanban,
  Edit3,
  Trash2,
  Calendar,
  ArrowUpRight,
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { extractApiError, formatShortDate } from '../utils/formatters';
import ProjectModal from '../components/ProjectModal';
import ConfirmModal from '../components/ConfirmModal';

const STATUS_BADGES = {
  Active: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  'On Hold': 'bg-amber-50 text-amber-700 border border-amber-200',
  Completed: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
};

export default function ProjectsPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [projectModal, setProjectModal] = useState({ open: false, project: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      const { data } = await api.get('/projects', {
        params: { search, status: statusFilter },
      });
      setProjects(data.projects);
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    loadProjects();
    const handler = () => loadProjects();
    window.addEventListener('devtrack:refresh', handler);
    return () => window.removeEventListener('devtrack:refresh', handler);
  }, [loadProjects]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/projects/${deleteTarget._id}`);
      showToast('Project deleted');
      setDeleteTarget(null);
      loadProjects();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create, organize, and track progress across all software initiatives.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setProjectModal({ open: true, project: null })}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#635BFF] to-[#7C69FF] text-white text-sm font-semibold shadow-sm hover:opacity-95 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by name or description..."
            className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#635BFF]"
          />
        </div>

        <div className="flex items-center gap-2">
          {['All', 'Active', 'On Hold', 'Completed'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#635BFF] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-52 bg-slate-200/70 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <FolderKanban className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">No projects match your filter</h3>
          <p className="text-xs text-slate-500 mt-1">
            Create a new project or adjust your search criteria.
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((project) => (
            <div
              key={project._id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      style={{ backgroundColor: project.color || '#635BFF' }}
                      className="w-3 h-9 rounded-full shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {project.category}
                      </span>
                      <h3
                        onClick={() => navigate(`/projects/${project._id}`)}
                        className="text-base font-bold text-slate-900 hover:text-[#635BFF] truncate cursor-pointer"
                      >
                        {project.name}
                      </h3>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                      STATUS_BADGES[project.status] || STATUS_BADGES.Active
                    }`}
                  >
                    {project.status}
                  </span>
                </div>

                <p className="text-xs text-slate-500 mt-3 line-clamp-2 min-h-[32px]">
                  {project.description}
                </p>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-500">
                      {project.completedCount}/{project.taskCount} tasks completed
                    </span>
                    <span className="font-bold text-slate-800">{project.progress}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{
                        width: `${project.progress}%`,
                        backgroundColor: project.color || '#635BFF',
                      }}
                      className="h-full rounded-full transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{formatShortDate(project.dueDate)}</span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => navigate(`/projects/${project._id}`)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#635BFF] hover:bg-indigo-50 cursor-pointer"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setProjectModal({ open: true, project })}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                    title="Edit project"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(project)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ProjectModal
        open={projectModal.open}
        project={projectModal.project}
        onClose={() => setProjectModal({ open: false, project: null })}
        onSaved={loadProjects}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Project?"
        message={`Deleting "${deleteTarget?.name}" will permanently delete all associated tasks and comments.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
