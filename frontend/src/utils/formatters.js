export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'DT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const formatShortDate = (dateStr) => {
  if (!dateStr) return 'No due date';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'No due date';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const toInputDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

export const getPriorityBadge = (priority) => {
  switch (priority) {
    case 'High':
      return 'bg-rose-50 text-rose-600 border border-rose-200/70';
    case 'Medium':
      return 'bg-amber-50 text-amber-600 border border-amber-200/70';
    case 'Low':
    default:
      return 'bg-emerald-50 text-emerald-600 border border-emerald-200/70';
  }
};

export const getStatusBadge = (status) => {
  switch (status) {
    case 'Completed':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'In Progress':
      return 'bg-blue-50 text-blue-700 border border-blue-200';
    case 'Todo':
    default:
      return 'bg-slate-100 text-slate-700 border border-slate-200';
  }
};

export const getIssueTypeBadge = (issueType) => {
  switch (issueType) {
    case 'Bug':
      return 'bg-red-50 text-red-600 border border-red-200';
    case 'Feature':
      return 'bg-indigo-50 text-indigo-600 border border-indigo-200';
    case 'Task':
    default:
      return 'bg-slate-100 text-slate-600 border border-slate-200';
  }
};

export const extractApiError = (err, fallback = 'Something went wrong. Please try again.') => {
  if (err?.response?.status === 405) {
    return 'API backend is not connected (HTTP 405). Deploy the backend and set VITE_API_URL in your frontend environment variables.';
  }
  if (err?.response?.data?.errors?.length) {
    return err.response.data.errors.map((e) => e.message).join(' • ');
  }
  return err?.response?.data?.message || err?.message || fallback;
};
