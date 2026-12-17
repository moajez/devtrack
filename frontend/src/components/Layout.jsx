import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  CheckCircle2,
  PlusSquare,
  User,
  Settings,
  LogOut,
  Search,
  Bell,
  ChevronDown,
  Code2,
  Rocket,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';
import ProjectModal from './ProjectModal';

export default function Layout({ globalSearch = '', onGlobalSearchChange, onProjectCreated }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(globalSearch);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onGlobalSearchChange) {
      onGlobalSearchChange(searchInput);
    } else {
      navigate(`/tasks?search=${encodeURIComponent(searchInput.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/projects', label: 'Projects', icon: FolderKanban },
    { to: '/tasks', label: 'My Tasks', icon: CheckCircle2 },
  ];

  const accountItems = [
    { to: '/profile', label: 'Profile', icon: User },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#17162E] text-slate-300 w-64 select-none">
      {/* Logo */}
      <div className="px-5 py-6 flex items-center justify-between">
        <div
          onClick={() => {
            navigate('/');
            setSidebarOpen(false);
          }}
          className="flex items-center gap-3 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#635BFF] to-[#8E7CFF] text-white flex items-center justify-center shadow-md shadow-indigo-950/50">
            <Code2 className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">DevTrack</span>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#635BFF] to-[#7B68FF] text-white shadow-md shadow-indigo-950/40'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            setProjectModalOpen(true);
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-all cursor-pointer"
        >
          <PlusSquare className="w-4 h-4 shrink-0" />
          <span>Create Project</span>
        </button>

        {accountItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#635BFF] to-[#7B68FF] text-white shadow-md shadow-indigo-950/40'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Logout & Companion Card */}
      <div className="p-3 space-y-3">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-rose-300 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>

        <div className="rounded-2xl bg-gradient-to-br from-[#372B7B] via-[#4C36A8] to-[#635BFF] p-4 text-white relative overflow-hidden shadow-lg">
          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center mb-3">
            <Rocket className="w-5 h-5 text-white" />
          </div>
          <p className="text-sm font-bold leading-snug">Build. Track. Ship.</p>
          <p className="text-[11px] text-indigo-100/90 mt-1">
            Your project management companion.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F7FB]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/70 px-4 sm:px-7 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  onGlobalSearchChange?.(e.target.value);
                }}
                placeholder="Search projects, tasks..."
                className="w-full rounded-xl bg-[#F3F4F8] border border-transparent focus:border-[#635BFF]/40 focus:bg-white pl-10 pr-4 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all"
              />
            </form>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl hover:bg-slate-100 text-slate-600 cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  2
                </span>
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-3 z-40">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                    <span className="text-xs font-semibold text-slate-900">Notifications</span>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-[#635BFF] font-medium cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="p-2 rounded-lg bg-slate-50">
                      <p className="font-medium text-slate-800">MongoDB persistence active</p>
                      <p className="text-slate-500 mt-0.5">
                        All projects, tasks, and comments sync directly to MongoDB.
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50">
                      <p className="font-medium text-slate-800">Tip: Track bugs with issue types</p>
                      <p className="text-slate-500 mt-0.5">
                        Tag tasks as Bug, Feature, or Task on the My Tasks view.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <div
                style={{ backgroundColor: user?.avatarColor || '#635BFF' }}
                className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
              >
                {getInitials(user?.name)}
              </div>
              <span className="hidden sm:inline text-sm font-medium text-slate-800">
                {user?.name || 'Developer'}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:inline" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7 max-w-[1400px] w-full mx-auto">
          <Outlet
            context={{
              openCreateProject: () => setProjectModalOpen(true),
            }}
          />
        </main>
      </div>

      <ProjectModal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onSaved={(project) => {
          onProjectCreated?.(project);
          window.dispatchEvent(new CustomEvent('devtrack:refresh'));
        }}
      />
    </div>
  );
}
