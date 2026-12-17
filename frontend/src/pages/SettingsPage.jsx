import { useState } from 'react';
import { Bell, ShieldCheck, Sliders, Save } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/formatters';

export default function SettingsPage() {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();

  const [prefs, setPrefs] = useState({
    emailNotifications: user?.preferences?.emailNotifications ?? true,
    defaultTaskView: user?.preferences?.defaultTaskView || 'board',
    compactMode: user?.preferences?.compactMode ?? false,
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwError, setPwError] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const handleSavePrefs = async (e) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      const { data } = await api.put('/auth/profile', { preferences: prefs });
      updateUserState(data.user);
      showToast('Preferences saved!');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError('');
    if (pwForm.newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    setSavingPw(true);
    try {
      await api.put('/auth/password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated successfully!');
    } catch (err) {
      setPwError(extractApiError(err));
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Configure workspace preferences and update your account password.
        </p>
      </div>

      {/* Workspace Preferences */}
      <form
        onSubmit={handleSavePrefs}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <Sliders className="w-4 h-4 text-[#635BFF]" />
          <h2 className="text-base font-semibold text-slate-900">Workspace Preferences</h2>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Bell className="w-4 h-4 text-slate-400 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-slate-900">Task & Bug Alerts</div>
              <div className="text-xs text-slate-500">
                Receive activity highlights for high-priority issues and comments.
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={prefs.emailNotifications}
            onChange={(e) => setPrefs({ ...prefs, emailNotifications: e.target.checked })}
            className="w-4 h-4 accent-[#635BFF] cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-slate-900">Default Task View</div>
            <div className="text-xs text-slate-500">
              Choose whether tasks open in Kanban Board or Table List view.
            </div>
          </div>
          <select
            value={prefs.defaultTaskView}
            onChange={(e) => setPrefs({ ...prefs, defaultTaskView: e.target.value })}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm bg-white"
          >
            <option value="board">Kanban Board</option>
            <option value="list">Table List</option>
          </select>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={savingPrefs}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#635BFF] hover:bg-[#5249F5] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{savingPrefs ? 'Saving...' : 'Save Preferences'}</span>
          </button>
        </div>
      </form>

      {/* Password Security */}
      <form
        onSubmit={handlePasswordChange}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <ShieldCheck className="w-4 h-4 text-[#635BFF]" />
          <h2 className="text-base font-semibold text-slate-900">Change Password</h2>
        </div>

        {pwError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
            {pwError}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Current Password
          </label>
          <input
            type="password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#635BFF]"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              New Password
            </label>
            <input
              type="password"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#635BFF]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Confirm New Password
            </label>
            <input
              type="password"
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#635BFF]"
              required
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={savingPw}
            className="px-5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
