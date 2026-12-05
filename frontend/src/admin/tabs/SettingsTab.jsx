import { useEffect, useState } from 'react';
import { Download, KeyRound, UserPlus, Save } from 'lucide-react';
import { adminApi, authApi, extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function SettingsTab() {
  const { admin, refreshAdmin } = useAuth();
  const [profile, setProfile] = useState({
    full_name: admin?.full_name || '',
    email: admin?.email || '',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    full_name: '',
    password: '',
    role: 'editor',
  });
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    if (admin?.role === 'super_admin') {
      adminApi
        .getUsers()
        .then((res) => setUsers(res.users || []))
        .catch(() => {});
    }
  }, [admin?.role]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    try {
      await authApi.updateProfile(profile);
      await refreshAdmin();
      setStatus({ type: 'success', message: 'Administrator profile updated.' });
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    if (passwords.newPassword !== passwords.confirmPassword) {
      return setStatus({ type: 'error', message: 'New passwords do not match.' });
    }
    try {
      await authApi.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setStatus({ type: 'success', message: 'Password updated successfully.' });
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  const handleBackupDownload = async () => {
    setStatus({ type: '', message: '' });
    try {
      const blob = await adminApi.downloadBackup();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hkt-tirunelveli-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    try {
      await adminApi.createUser(newUser);
      setNewUser({ username: '', email: '', full_name: '', password: '', role: 'editor' });
      const res = await adminApi.getUsers();
      setUsers(res.users || []);
      setStatus({ type: 'success', message: 'Administrator account created.' });
    } catch (err) {
      setStatus({ type: 'error', message: extractErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-temple-brown">Admin Account & Security Settings</h2>
        <p className="text-sm text-temple-grey mt-1">
          Signed in as <strong>{admin?.username}</strong> ({admin?.role}).
        </p>
      </div>

      {status.message && (
        <div
          className={`p-3.5 rounded-xl text-sm border ${
            status.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {status.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile */}
        <form onSubmit={handleProfileSave} className="devotional-card p-6 space-y-4">
          <h3 className="font-bold text-temple-brown">Profile Details</h3>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">Full Name</label>
            <input
              type="text"
              required
              value={profile.full_name}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">Email</label>
            <input
              type="email"
              required
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile</span>
          </button>
        </form>

        {/* Change Password */}
        <form onSubmit={handlePasswordChange} className="devotional-card p-6 space-y-4">
          <h3 className="font-bold text-temple-brown flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-temple-saffron" />
            <span>Change Password</span>
          </h3>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              New Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-temple-grey mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-temple-border text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-brown text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            <span>Update Password</span>
          </button>
        </form>
      </div>

      {/* Super Admin Tools: Backup & User Creation */}
      {admin?.role === 'super_admin' && (
        <div className="space-y-6">
          <div className="devotional-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-temple-brown">Database Backup</h3>
              <p className="text-sm text-temple-grey mt-0.5">
                Download a complete JSON snapshot of all temple schedules, festivals, classes, and bilingual content.
              </p>
            </div>
            <button
              type="button"
              onClick={handleBackupDownload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-temple-cream border border-temple-border text-temple-brown text-sm font-semibold hover:border-temple-saffron shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 text-temple-saffron" />
              <span>Download Backup</span>
            </button>
          </div>

          <div className="devotional-card p-6 space-y-5">
            <h3 className="font-bold text-temple-brown flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-temple-saffron" />
              <span>Admin Accounts</span>
            </h3>

            <form onSubmit={handleCreateUser} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                required
                placeholder="Username"
                value={newUser.username}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                className="px-3 py-2 rounded-xl border border-temple-border text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="px-3 py-2 rounded-xl border border-temple-border text-sm"
              />
              <input
                type="text"
                required
                placeholder="Full Name"
                value={newUser.full_name}
                onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                className="px-3 py-2 rounded-xl border border-temple-border text-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="Password (8+ chars)"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="px-3 py-2 rounded-xl border border-temple-border text-sm"
              />
              <div className="flex gap-2">
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="px-2.5 py-2 rounded-xl border border-temple-border text-sm bg-white"
                >
                  <option value="editor">Editor</option>
                  <option value="super_admin">Super Admin</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-temple-saffron text-white text-sm font-semibold hover:bg-temple-saffron-dark cursor-pointer"
                >
                  Add
                </button>
              </div>
            </form>

            <div className="space-y-2 text-sm">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-temple-bg border border-temple-border"
                >
                  <div>
                    <span className="font-semibold text-temple-brown">{u.full_name}</span>{' '}
                    <span className="text-temple-grey">(@{u.username})</span>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-temple-cream text-temple-saffron-dark font-medium">
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
