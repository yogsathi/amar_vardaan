'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminShell } from '@/components/admin/AdminShell';
import { getRoleLabel, type UserRole } from '@/lib/rbac';
import { UserPlus, Trash2, ShieldCheck, Edit } from 'lucide-react';

interface UserRow {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  city?: string;
  bio?: string;
  isActive: boolean;
  approvalStatus?: 'approved' | 'pending' | 'rejected';
  twoFactorEnabled: boolean;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'author' as UserRole,
    bio: '',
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

  const resetForm = () => {
    setEditingId(null);
    setForm({ name: '', email: '', password: '', role: 'author', bio: '' });
    setError('');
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
    setSuccessMsg('Staff account created!');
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

  return (
    <AdminShell>
      <h1 className="font-serif text-2xl font-black text-neutral-950 mb-6">
        User, Role &amp; Security Management
      </h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-6">
          <form
            onSubmit={handleSubmit}
            autoComplete="off"
            className="rounded border border-neutral-200 bg-white p-5 space-y-3"
          >
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold">
              <UserPlus className="h-5 w-5 text-[#c8102e]" />
              {editingId ? 'Edit Staff / Admin Account' : 'Create Staff Account'}
            </h2>
            <input
              type="text"
              required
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
              minLength={editingId && !form.password ? undefined : 8}
              autoComplete="new-password"
              placeholder={
                editingId
                  ? 'New Password (leave blank to keep current)'
                  : 'Initial Password (min 8 chars) *'
              }
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            >
              <option value="reporter">Reporter</option>
              <option value="author">Author</option>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
            <textarea
              rows={2}
              placeholder="Author Bio"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            {error && <p className="text-xs text-red-600">{error}</p>}
            {successMsg && <p className="text-xs text-emerald-700 font-medium">{successMsg}</p>}
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded bg-[#c8102e] py-2 text-sm font-bold text-white hover:bg-[#9e0c24]"
              >
                {editingId ? 'Update Account' : 'Create Account'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded border border-neutral-300 px-3 py-2 text-sm font-semibold text-neutral-700"
                >
                  Cancel
                </button>
              )}
            </div>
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
                <th className="px-4 py-3">2FA</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-semibold">{u.name}</td>
                  <td className="px-4 py-3 text-xs text-neutral-600">{u.email}</td>
                  <td className="px-4 py-3 text-xs font-bold text-[#c8102e]">
                    {getRoleLabel(u.role)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {u.twoFactorEnabled ? 'Enabled' : 'Off'}
                  </td>
                  <td className="px-4 py-3">
                    {u.approvalStatus === 'pending' && !u.isActive ? (
                      <button
                        type="button"
                        onClick={() => toggleActive(u)}
                        className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 hover:bg-emerald-600 hover:text-white"
                        title="Click to Approve Account"
                      >
                        Pending &bull; Approve
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleActive(u)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Disabled'}
                      </button>
                    )}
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
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
