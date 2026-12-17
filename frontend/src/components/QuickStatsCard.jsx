import { BarChart3, Lightbulb } from 'lucide-react';

export default function QuickStatsCard({ stats }) {
  const total = stats?.totalTasks || 0;
  const completed = stats?.completedTasks || 0;
  const inProgress = stats?.inProgressTasks || 0;
  const pending = stats?.todoTasks || 0;
  const rate = stats?.completionRate || 0;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const completedLen = total > 0 ? (completed / total) * circumference : 0;
  const inProgressLen = total > 0 ? (inProgress / total) * circumference : 0;

  let encouragement = "You're on track! Keep up the great work.";
  if (total === 0) {
    encouragement = 'Create your first task to start tracking progress!';
  } else if (rate === 100) {
    encouragement = 'All tasks completed! Great momentum across your workspace.';
  } else if (rate < 30) {
    encouragement = 'Pick a high-priority task to build momentum today.';
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 rounded-lg bg-indigo-50 text-[#635BFF] flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">Quick Stats</h2>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="relative w-32 h-32 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
              {/* Background pending track */}
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="12"
              />
              {/* In Progress segment */}
              {inProgressLen > 0 && (
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="12"
                  strokeDasharray={`${inProgressLen} ${circumference}`}
                  strokeDashoffset={-completedLen}
                  strokeLinecap="butt"
                />
              )}
              {/* Completed segment */}
              {completedLen > 0 && (
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#22C55E"
                  strokeWidth="12"
                  strokeDasharray={`${completedLen} ${circumference}`}
                  strokeLinecap="round"
                />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-bold text-slate-900 leading-none">{rate}%</span>
              <span className="text-[11px] font-medium text-slate-500 mt-1 leading-tight">
                Overall
                <br />
                Completion
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
                <span>Completed</span>
              </div>
              <span className="font-semibold text-slate-900">{completed}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]" />
                <span>In Progress</span>
              </div>
              <span className="font-semibold text-slate-900">{inProgress}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                <span>Pending</span>
              </div>
              <span className="font-semibold text-slate-900">{pending}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-[#F4F2FF] border border-[#E6E1FF] px-3.5 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-white text-[#635BFF] flex items-center justify-center shrink-0 shadow-xs">
          <Lightbulb className="w-4 h-4" />
        </div>
        <div className="text-xs">
          <p className="font-semibold text-slate-800">{encouragement.split('!')[0]}!</p>
          <p className="text-slate-500 mt-0.5">
            {encouragement.split('!')[1]?.trim() || 'Keep tracking your issues cleanly.'}
          </p>
        </div>
      </div>
    </div>
  );
}
