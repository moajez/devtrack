export default function StatCard({ title, value, icon: Icon, theme = 'blue' }) {
  const themes = {
    blue: {
      card: 'bg-gradient-to-br from-[#EDF4FF] to-[#E3EEFF] border-[#D8E7FF]',
      iconBg: 'bg-[#3B82F6]',
      stroke: '#3B82F6',
      fill: 'rgba(59, 130, 246, 0.12)',
    },
    green: {
      card: 'bg-gradient-to-br from-[#E9F9F0] to-[#DCF5E7] border-[#CEF0DD]',
      iconBg: 'bg-[#22C55E]',
      stroke: '#22C55E',
      fill: 'rgba(34, 197, 94, 0.12)',
    },
    amber: {
      card: 'bg-gradient-to-br from-[#FEF7E5] to-[#FDF0CE] border-[#FBE7B5]',
      iconBg: 'bg-[#F59E0B]',
      stroke: '#F59E0B',
      fill: 'rgba(245, 158, 11, 0.14)',
    },
    purple: {
      card: 'bg-gradient-to-br from-[#F3EDFF] to-[#EAE0FF] border-[#DFD0FE]',
      iconBg: 'bg-[#7C5CFC]',
      stroke: '#7C5CFC',
      fill: 'rgba(124, 92, 252, 0.14)',
    },
  };

  const t = themes[theme] || themes.blue;

  return (
    <div
      className={`rounded-2xl border p-4 flex items-center justify-between gap-2 transition-transform hover:-translate-y-0.5 ${t.card}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-10 h-10 rounded-full ${t.iconBg} text-white flex items-center justify-center shrink-0 shadow-sm`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="text-2xl font-bold text-slate-900 leading-tight">{value}</div>
          <div className="text-xs font-medium text-slate-600 whitespace-nowrap mt-0.5">
            {title}
          </div>
        </div>
      </div>

      {/* Decorative wave sparkline */}
      <svg
        viewBox="0 0 80 36"
        className="w-12 xl:w-14 h-8 shrink-0 opacity-90"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2 28 C14 28, 18 14, 30 18 C42 22, 48 8, 60 12 C68 15, 72 6, 78 4 L78 36 L2 36 Z"
          fill={t.fill}
        />
        <path
          d="M2 28 C14 28, 18 14, 30 18 C42 22, 48 8, 60 12 C68 15, 72 6, 78 4"
          stroke={t.stroke}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
