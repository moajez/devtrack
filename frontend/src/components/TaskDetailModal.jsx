import { useEffect, useState } from 'react';
import {
  X,
  Calendar,
  Bug,
  MessageSquare,
  Send,
  Trash2,
  Edit3,
  Folder,
} from 'lucide-react';
import api from '../services/api';
import {
  extractApiError,
  formatShortDate,
  getInitials,
  getIssueTypeBadge,
  getPriorityBadge,
  getStatusBadge,
} from '../utils/formatters';
import { useToast } from '../context/ToastContext';

const STATUSES = ['Todo', 'In Progress', 'Completed'];
const PRIORITIES = ['Low', 'Medium', 'High'];

export default function TaskDetailModal({
  taskId,
  open,
  onClose,
  onEditTask,
  onDeleteTask,
  onTaskUpdated,
}) {
  const { showToast } = useToast();
  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    if (!open || !taskId) return;
    let active = true;
    setLoading(true);
    setCommentError('');
    api
      .get(`/tasks/${taskId}`)
      .then(({ data }) => {
        if (!active) return;
        setTask(data.task);
        setComments(data.comments || []);
      })
      .catch((err) => {
        if (active) showToast(extractApiError(err), 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, taskId, showToast]);

  if (!open) return null;

  const handleQuickUpdate = async (patch) => {
    if (!task) return;
    try {
      const { data } = await api.put(`/tasks/${task._id}`, patch);
      setTask(data.task);
      onTaskUpdated?.(data.task);
      showToast('Task updated');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    setCommentError('');
    if (!commentText.trim()) {
      setCommentError('Please enter a comment before posting.');
      return;
    }

    setSubmittingComment(true);
    try {
      const { data } = await api.post(`/tasks/${task._id}/comments`, {
        text: commentText.trim(),
      });
      const updatedComments = [...comments, data.comment];
      setComments(updatedComments);
      setCommentText('');
      const updatedTask = { ...task, commentCount: updatedComments.length };
      setTask(updatedTask);
      onTaskUpdated?.(updatedTask);
      showToast('Comment added');
    } catch (err) {
      setCommentError(extractApiError(err));
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/tasks/${task._id}/comments/${commentId}`);
      const updatedComments = comments.filter((c) => c._id !== commentId);
      setComments(updatedComments);
      const updatedTask = { ...task, commentCount: updatedComments.length };
      setTask(updatedTask);
      onTaskUpdated?.(updatedTask);
      showToast('Comment removed');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Folder className="w-4 h-4 text-[#635BFF]" />
            <span>{task?.project?.name || 'Task Details'}</span>
          </div>
          <div className="flex items-center gap-2">
            {task && (
              <>
                <button
                  onClick={() => {
                    onClose();
                    onEditTask?.(task);
                  }}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#635BFF] hover:bg-indigo-50 cursor-pointer"
                  title="Edit task"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    onClose();
                    onDeleteTask?.(task);
                  }}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title="Delete task"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {loading || !task ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading task details...</div>
        ) : (
          <div className="p-6 overflow-y-auto space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${getIssueTypeBadge(
                    task.issueType
                  )}`}
                >
                  {task.issueType === 'Bug' && <Bug className="w-3 h-3" />}
                  {task.issueType}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusBadge(
                    task.status
                  )}`}
                >
                  {task.status}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getPriorityBadge(
                    task.priority
                  )}`}
                >
                  {task.priority} Priority
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-900">{task.title}</h2>
              <p className="text-sm text-slate-600 mt-2 whitespace-pre-line">
                {task.description || 'No description provided for this task.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 rounded-xl p-4 border border-slate-100">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Status
                </label>
                <select
                  value={task.status}
                  onChange={(e) => handleQuickUpdate({ status: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Priority
                </label>
                <select
                  value={task.priority}
                  onChange={(e) => handleQuickUpdate({ priority: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Due Date
                </label>
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 py-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{formatShortDate(task.dueDate)}</span>
                </div>
              </div>
            </div>

            {/* Comments Section */}
            <div className="border-t border-slate-100 pt-5">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="w-4 h-4 text-[#635BFF]" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Comments ({comments.length})
                </h3>
              </div>

              <div className="space-y-3 mb-4 max-h-52 overflow-y-auto pr-1">
                {comments.length === 0 ? (
                  <p className="text-xs text-slate-400 py-2">
                    No comments yet. Add notes, updates, or bug reproduction steps below.
                  </p>
                ) : (
                  comments.map((comment) => (
                    <div
                      key={comment._id}
                      className="flex items-start gap-3 bg-slate-50 rounded-xl p-3 border border-slate-100"
                    >
                      <div
                        style={{
                          backgroundColor: comment.author?.avatarColor || '#635BFF',
                        }}
                        className="w-7 h-7 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0"
                      >
                        {getInitials(comment.author?.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900">
                            {comment.author?.name || 'Developer'}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-400">
                              {formatShortDate(comment.createdAt)}
                            </span>
                            <button
                              onClick={() => handleDeleteComment(comment._id)}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                              title="Delete comment"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-700 mt-1">{comment.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddComment} className="space-y-2">
                {commentError && (
                  <p className="text-xs text-rose-600 font-medium">{commentError}</p>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment or status update..."
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 focus:border-[#635BFF]"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment}
                    className="px-4 py-2 rounded-xl bg-[#635BFF] hover:bg-[#5249F5] text-white text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Post</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
