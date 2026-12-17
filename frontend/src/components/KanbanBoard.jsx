import { Plus, Calendar, CheckCircle2, Bug, MessageSquare } from 'lucide-react';
import { formatShortDate, getInitials, getPriorityBadge } from '../utils/formatters';

const COLUMNS = [
  {
    key: 'Todo',
    label: 'To Do',
    dotClass: 'border-2 border-slate-400 bg-white',
    headerBg: 'bg-[#F3F4F8]',
    badgeBg: 'bg-slate-200/80 text-slate-700',
  },
  {
    key: 'In Progress',
    label: 'In Progress',
    dotClass: 'bg-[#3B82F6]',
    headerBg: 'bg-[#ECF3FF]',
    badgeBg: 'bg-blue-100 text-blue-700',
  },
  {
    key: 'Completed',
    label: 'Completed',
    dotClass: 'bg-[#22C55E]',
    headerBg: 'bg-[#E9F9F0]',
    badgeBg: 'bg-emerald-100 text-emerald-700',
  },
];

export default function KanbanBoard({
  tasks = [],
  onQuickAdd,
  onSelectTask,
  onToggleComplete,
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {COLUMNS.map((col) => {
        const columnTasks = tasks.filter((t) => t.status === col.key);

        return (
          <div
            key={col.key}
            className="rounded-2xl border border-slate-200/80 bg-[#FAFBFD] flex flex-col overflow-hidden"
          >
            <div
              className={`px-4 py-3 flex items-center justify-between border-b border-slate-200/60 ${col.headerBg}`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${col.dotClass}`} />
                <span className="text-sm font-semibold text-slate-800">{col.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${col.badgeBg}`}
                >
                  {columnTasks.length}
                </span>
              </div>
              {onQuickAdd && (
                <button
                  type="button"
                  onClick={() => onQuickAdd(col.key)}
                  className="w-6 h-6 rounded-lg hover:bg-white/80 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                  title={`Add task to ${col.label}`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="p-3 space-y-2.5 flex-1 min-h-[160px]">
              {columnTasks.length === 0 ? (
                <div className="h-32 flex flex-col items-center justify-center text-center px-3">
                  <p className="text-xs text-slate-400">No tasks in {col.label}</p>
                  {onQuickAdd && (
                    <button
                      type="button"
                      onClick={() => onQuickAdd(col.key)}
                      className="mt-2 text-xs font-medium text-[#635BFF] hover:underline cursor-pointer"
                    >
                      + Add a task
                    </button>
                  )}
                </div>
              ) : (
                columnTasks.map((task) => (
                  <div
                    key={task._id}
                    onClick={() => onSelectTask?.(task)}
                    className="group bg-white rounded-xl border border-slate-200/80 p-3.5 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        {task.status === 'Completed' ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleComplete?.(task);
                            }}
                            className="mt-0.5 text-[#22C55E] hover:opacity-80 shrink-0 cursor-pointer"
                            title="Mark as Todo"
                          >
                            <CheckCircle2 className="w-4 h-4 fill-emerald-500 text-white" />
                          </button>
                        ) : null}
                        <h4 className="text-sm font-semibold text-slate-800 group-hover:text-[#635BFF] transition-colors leading-snug">
                          {task.title}
                        </h4>
                      </div>
                      {task.issueType === 'Bug' && (
                        <span
                          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-600 text-[10px] font-semibold shrink-0"
                          title="Bug Report"
                        >
                          <Bug className="w-3 h-3" />
                          Bug
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center flex-wrap gap-2">
                        {task.status !== 'Completed' && (
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${getPriorityBadge(
                              task.priority
                            )}`}
                          >
                            {task.priority}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                          <Calendar className="w-3 h-3" />
                          {formatShortDate(task.dueDate)}
                        </span>
                        {task.commentCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                            <MessageSquare className="w-3 h-3" />
                            {task.commentCount}
                          </span>
                        )}
                      </div>

                      <div
                        style={{
                          backgroundColor: task.assignee?.avatarColor || '#635BFF',
                        }}
                        className="w-6 h-6 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0"
                        title={task.assignee?.name || 'Assignee'}
                      >
                        {getInitials(task.assignee?.name)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
