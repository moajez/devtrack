import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Bug,
  MessageSquare,
  Calendar,
  Trash2,
  Edit3,
  LayoutGrid,
  List,
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  extractApiError,
  formatShortDate,
  getIssueTypeBadge,
  getPriorityBadge,
  getStatusBadge,
} from '../utils/formatters';
import KanbanBoard from '../components/KanbanBoard';
import TaskModal from '../components/TaskModal';
import TaskDetailModal from '../components/TaskDetailModal';
import ConfirmModal from '../components/ConfirmModal';

export default function MyTasksPage() {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [issueTypeFilter, setIssueTypeFilter] = useState('All');
  const [projectFilter, setProjectFilter] = useState('All');

  const [taskModal, setTaskModal] = useState({
    open: false,
    task: null,
    defaultStatus: 'Todo',
  });
  const [detailModal, setDetailModal] = useState({ open: false, taskId: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [tasksRes, projectsRes] = await Promise.all([
        api.get('/tasks', {
          params: {
            search,
            status: statusFilter,
            priority: priorityFilter,
            issueType: issueTypeFilter,
            projectId: projectFilter,
          },
        }),
        api.get('/projects'),
      ]);
      setTasks(tasksRes.data.tasks);
      setProjects(projectsRes.data.projects);
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, issueTypeFilter, projectFilter, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusChange = async (taskId, nextStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: nextStatus });
      showToast(`Status updated to ${nextStatus}`);
      loadData();
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/tasks/${deleteTarget._id}`);
      showToast('Task deleted');
      setDeleteTarget(null);
      loadData();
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
          <h1 className="text-2xl font-bold text-slate-900">My Tasks & Issues</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Search, filter, update status, and report software bugs across projects.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'list' ? 'bg-[#635BFF] text-white' : 'text-slate-500'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'board' ? 'bg-[#635BFF] text-white' : 'text-slate-500'
              }`}
              title="Board View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={projects.length === 0}
            onClick={() =>
              setTaskModal({ open: true, task: null, defaultStatus: 'Todo' })
            }
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#635BFF] to-[#7C69FF] text-white text-sm font-semibold shadow-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks by title or description..."
            className="w-full h-10 rounded-xl border border-slate-200 pl-10 pr-4 text-sm focus:outline-none focus:border-[#635BFF]"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm bg-white focus:outline-none focus:border-[#635BFF]"
          >
            <option value="All">All Statuses</option>
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm bg-white focus:outline-none focus:border-[#635BFF]"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          <select
            value={issueTypeFilter}
            onChange={(e) => setIssueTypeFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm bg-white focus:outline-none focus:border-[#635BFF]"
          >
            <option value="All">All Types</option>
            <option value="Task">Task</option>
            <option value="Bug">Bug</option>
            <option value="Feature">Feature</option>
          </select>

          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm bg-white focus:outline-none focus:border-[#635BFF]"
          >
            <option value="All">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tasks Content */}
      {loading ? (
        <div className="h-64 bg-slate-200/70 rounded-2xl animate-pulse" />
      ) : viewMode === 'board' ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <KanbanBoard
            tasks={tasks}
            onQuickAdd={(status) =>
              setTaskModal({ open: true, task: null, defaultStatus: status })
            }
            onSelectTask={(task) => setDetailModal({ open: true, taskId: task._id })}
            onToggleComplete={(task) =>
              handleStatusChange(task._id, task.status === 'Completed' ? 'Todo' : 'Completed')
            }
          />
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <p className="text-sm font-semibold text-slate-800">No tasks match your filters</p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing your search filters or create a new task.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Task / Issue</th>
                  <th className="py-3.5 px-4">Project</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {tasks.map((task) => (
                  <tr
                    key={task._id}
                    onClick={() => setDetailModal({ open: true, taskId: task._id })}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-slate-900">{task.title}</div>
                      {task.commentCount > 0 && (
                        <div className="inline-flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                          <MessageSquare className="w-3 h-3" />
                          <span>
                            {task.commentCount} {task.commentCount === 1 ? 'comment' : 'comments'}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        <span
                          style={{ backgroundColor: task.project?.color || '#635BFF' }}
                          className="w-2 h-2 rounded-full"
                        />
                        {task.project?.name || 'Project'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${getIssueTypeBadge(
                          task.issueType
                        )}`}
                      >
                        {task.issueType === 'Bug' && <Bug className="w-3 h-3" />}
                        {task.issueType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getPriorityBadge(
                          task.priority
                        )}`}
                      >
                        {task.priority}
                      </span>
                    </td>
                    <td
                      className="py-3.5 px-4 whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer focus:outline-none whitespace-nowrap ${getStatusBadge(
                          task.status
                        )}`}
                      >
                        <option value="Todo">Todo</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatShortDate(task.dueDate)}
                      </span>
                    </td>
                    <td
                      className="py-3.5 px-5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setTaskModal({ open: true, task, defaultStatus: task.status })
                          }
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#635BFF] hover:bg-indigo-50 cursor-pointer"
                          title="Edit task"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(task)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Delete task"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <TaskModal
        open={taskModal.open}
        task={taskModal.task}
        projects={projects}
        defaultStatus={taskModal.defaultStatus}
        onClose={() => setTaskModal({ open: false, task: null, defaultStatus: 'Todo' })}
        onSaved={loadData}
      />

      <TaskDetailModal
        open={detailModal.open}
        taskId={detailModal.taskId}
        onClose={() => setDetailModal({ open: false, taskId: null })}
        onEditTask={(task) =>
          setTaskModal({ open: true, task, defaultStatus: task.status })
        }
        onDeleteTask={(task) => setDeleteTarget(task)}
        onTaskUpdated={loadData}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Task?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteTask}
      />
    </div>
  );
}
