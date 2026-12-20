'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminShell } from '@/components/admin/AdminShell';
import { getRoleLabel, type Permission, type UserRole } from '@/lib/rbac';
import { UserPlus, Trash2, ShieldCheck, Edit, Users, Shield } from 'lucide-react';

interface UserRow {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  city?: string;
  bio?: string;
  isActive: boolean;
  approvalStatus?: 'approved' | 'pending' | 'rejected';
  customPermissions?: string[];
  twoFactorEnabled: boolean;
}

const ADMIN_PERMISSION_OPTIONS: { key: Permission; label: string }[] = [
  { key: 'dashboard:view', label: 'Dashboard' },
  { key: 'articles:read', label: 'View Articles' },
  { key: 'articles:create', label: 'Create Articles' },
  { key: 'articles:publish', label: 'Publish & Live Blogs / e-Paper' },
  { key: 'categories:manage', label: 'Categories' },
  { key: 'media:manage', label: 'Media & Videos' },
  { key: 'ads:manage', label: 'Advertisements' },
  { key: 'subscribers:manage', label: 'Audience & Inbox' },
  { key: 'users:manage', label: 'Users & Admin Login' },
  { key: 'settings:manage', label: 'Site, Homepage & Live Studio' },
  { key: 'logs:view', label: 'Activity Logs' },
];

export default function AdminUsersPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'portal' | 'admin'>('portal');
  const [users, setUsers] = useState<UserRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'reporter' as UserRole,
    bio: '',
    customPermissions: ADMIN_PERMISSION_OPTIONS.map((p) => p.key) as string[],
  });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // 2FA state for logged-in user
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [twoFaMsg, setTwoFaMsg] = useState('');

  const load = async () => {
    const res = await fetch('/api/users');
    const data = await res.json();
    if (data.success) setUsers(data.data.users || []);
  };

  useEffect(() => {
    load();
  }, []);

  const switchTab = (next: 'portal' | 'admin') => {
    setTab(next);
    setEditingId(null);
    setError('');
    setSuccessMsg('');
    setForm({
      name: '',
      email: '',
      password: '',
      role: next === 'admin' ? 'admin' : 'reporter',
      bio: '',
      customPermissions: ADMIN_PERMISSION_OPTIONS.map((p) => p.key),
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: '',
      email: '',
      password: '',
      role: tab === 'admin' ? 'admin' : 'reporter',
      bio: '',
      customPermissions: ADMIN_PERMISSION_OPTIONS.map((p) => p.key),
    });
    setError('');
  };

  const togglePermission = (perm: string) => {
    setForm((prev) => {
      const exists = prev.customPermissions.includes(perm);
      return {
        ...prev,
        customPermissions: exists
          ? prev.customPermissions.filter((p) => p !== perm)
          : [...prev.customPermissions, perm],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (editingId) {
      const payload: Record<string, unknown> = {
        name: form.name,
        email: form.email,
        role: form.role,
        bio: form.bio,
        customPermissions: form.customPermissions,
      };
      if (form.password.trim()) {
        payload.password = form.password.trim();
      }
      const res = await fetch(`/api/users/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Could not update user');
        return;
      }
      if (data.data?.requiresRelogin) {
        router.push('/admin/login');
        router.refresh();
        return;
      }
      setSuccessMsg('Account updated successfully!');
      resetForm();
      load();
      return;
    }

    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setError(data.error || 'Could not create user');
      return;
    }
    setSuccessMsg(tab === 'admin' ? 'New Admin account created!' : 'User account created!');
    resetForm();
    load();
  };

  const handleEditClick = (u: UserRow) => {
    setEditingId(u._id);
    setError('');
    setSuccessMsg('');
    setForm({
      name: u.name,
      email: u.email,
      password: '',
      role: u.role,
      bio: u.bio || '',
      customPermissions:
        u.customPermissions && u.customPermissions.length > 0
          ? u.customPermissions
          : ADMIN_PERMISSION_OPTIONS.map((p) => p.key),
    });
  };

  const toggleActive = async (u: UserRow) => {
    await fetch(`/api/users/${u._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this user permanently?')) return;
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) alert(data.error || 'Could not delete user');
    else load();
  };

  const setup2FA = async () => {
    const res = await fetch('/api/auth/2fa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'generate' }),
    });
    const data = await res.json();
    if (data.success) setQrDataUrl(data.data.qrDataUrl);
  };

  const enable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/2fa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'enable', code: totpCode }),
    });
    const data = await res.json();
    if (data.success) {
      setTwoFaMsg('2FA enabled on your account!');
      setQrDataUrl('');
      setTotpCode('');
      load();
    } else {
      setTwoFaMsg(data.error || 'Invalid code');
    }
  };

  const adminUsers = users.filter((u) => u.role === 'super_admin' || u.role === 'admin');
  const portalUsers = users.filter((u) => u.role !== 'super_admin' && u.role !== 'admin');
  const displayedUsers = tab === 'admin' ? adminUsers : portalUsers;

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-2xl font-black text-neutral-950">
            Users &amp; Admin Login Management
          </h1>
          <p className="text-xs text-neutral-500">
            Manage registered website users (Active/Inactive) separately from Admin CMS logins &amp; permissions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => switchTab('portal')}
            className={`inline-flex items-center gap-1.5 rounded px-4 py-2 text-xs font-bold uppercase ${
              tab === 'portal'
                ? 'bg-[#c8102e] text-white'
                : 'bg-white border border-neutral-300 text-neutral-800'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Portal Users ({portalUsers.length})
          </button>
          <button
            type="button"
            onClick={() => switchTab('admin')}
            className={`inline-flex items-center gap-1.5 rounded px-4 py-2 text-xs font-bold uppercase ${
              tab === 'admin'
                ? 'bg-[#c8102e] text-white'
                : 'bg-white border border-neutral-300 text-neutral-800'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            Admin Login &amp; Permissions ({adminUsers.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-6">
          <form
            onSubmit={handleSubmit}
            autoComplete="off"
            className="rounded border border-neutral-200 bg-white p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-serif text-lg font-bold">
                <UserPlus className="h-5 w-5 text-[#c8102e]" />
                {editingId
                  ? tab === 'admin'
                    ? 'Edit Admin User'
                    : 'Edit Portal User'
                  : tab === 'admin'
                  ? 'Create Admin Login'
                  : 'Create Portal User'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-neutral-500 hover:text-[#c8102e]"
                >
                  Cancel
                </button>
              )}
            </div>

            <input
              type="text"
              required
              autoComplete="off"
              placeholder="Full Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              type="email"
              required
              autoComplete="off"
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              type="password"
              required={!editingId}
              minLength={8}
              autoComplete="new-password"
              placeholder={editingId ? 'New Password (blank to keep current)' : 'Password (min 8 chars) *'}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />

            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            >
              {tab === 'admin' ? (
                <>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </>
              ) : (
                <>
                  <option value="reporter">Reporter / Bureau</option>
                  <option value="author">Author / Columnist</option>
                  <option value="editor">Editor</option>
                </>
              )}
            </select>

            <textarea
              rows={2}
              placeholder="Bio / Notes"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />

            {tab === 'admin' && (
              <div className="rounded border border-neutral-200 bg-neutral-50 p-3 space-y-2">
                <span className="block text-xs font-bold uppercase text-neutral-700">
                  Admin Module Permissions
                </span>
                <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto">
                  {ADMIN_PERMISSION_OPTIONS.map((perm) => (
                    <label key={perm.key} className="flex items-center gap-2 text-xs text-neutral-800">
                      <input
                        type="checkbox"
                        checked={form.customPermissions.includes(perm.key)}
                        onChange={() => togglePermission(perm.key)}
                      />
                      <span>{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}
            {successMsg && <p className="text-xs font-medium text-emerald-700">{successMsg}</p>}

            <button
              type="submit"
              className="w-full rounded bg-[#c8102e] py-2 text-sm font-bold text-white hover:bg-[#9e0c24]"
            >
              {editingId ? 'Save Changes' : tab === 'admin' ? 'Create Admin Login' : 'Create User'}
            </button>
          </form>

          {/* 2FA Setup Card */}
          <div className="rounded border border-neutral-200 bg-white p-5 space-y-3">
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold">
              <ShieldCheck className="h-5 w-5 text-[#c8102e]" /> Your Two-Factor Auth (2FA)
            </h2>
            <p className="text-xs text-neutral-600">
              Protect your CMS account using Google Authenticator or any TOTP app.
            </p>
            {!qrDataUrl ? (
              <button
                type="button"
                onClick={setup2FA}
                className="rounded border border-neutral-900 px-4 py-2 text-xs font-bold uppercase hover:bg-neutral-900 hover:text-white"
              >
                Setup / Regenerate 2FA QR
              </button>
            ) : (
              <form onSubmit={enable2FA} className="space-y-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrDataUrl} alt="2FA QR Code" className="h-40 w-40 border" />
                <input
                  type="text"
                  required
                  placeholder="Enter 6-digit code"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded bg-emerald-700 py-2 text-xs font-bold uppercase text-white"
                >
                  Verify &amp; Enable 2FA
                </button>
              </form>
            )}
            {twoFaMsg && <p className="text-xs font-medium text-emerald-700">{twoFaMsg}</p>}
          </div>
        </div>

        <div className="lg:col-span-8 overflow-x-auto rounded border border-neutral-200 bg-white h-fit">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-neutral-50 text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">{tab === 'admin' ? '2FA' : 'City'}</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {displayedUsers.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-semibold">{u.name}</td>
                  <td className="px-4 py-3 text-xs text-neutral-600">{u.email}</td>
                  <td className="px-4 py-3 text-xs font-bold text-[#c8102e]">
                    {getRoleLabel(u.role)}
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-600">
                    {tab === 'admin' ? (u.twoFactorEnabled ? 'Enabled' : 'Off') : u.city || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(u)}
                      title="Click to toggle Active / Inactive"
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => handleEditClick(u)}
                      className="text-neutral-600 hover:text-[#c8102e]"
                      title="Edit account"
                    >
                      <Edit className="inline h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(u._id)}
                      className="text-neutral-500 hover:text-red-700"
                      title="Delete account"
                    >
                      <Trash2 className="inline h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {displayedUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-xs text-neutral-500">
                    {tab === 'admin'
                      ? 'No admin accounts found.'
                      : 'No registered portal users yet. New signups from the website appear here automatically.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
