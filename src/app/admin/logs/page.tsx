'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { formatDateTime } from '@/lib/utils';

interface LogRow {
  _id: string;
  userEmail: string;
  action: string;
  resource: string;
  details: string;
  ipAddress: string;
  severity: 'info' | 'warning' | 'security';
  createdAt: string;
}

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [severity, setSeverity] = useState('');

  useEffect(() => {
    const params = severity ? `?severity=${severity}` : '';
    fetch(`/api/admin/logs${params}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setLogs(d.data.logs || []);
      });
  }, [severity]);

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-2xl font-black text-neutral-950">
            Activity &amp; Security Audit Logs
          </h1>
          <p className="text-sm text-neutral-600">
            Track admin logins, failed attempts, content changes, and security events.
          </p>
        </div>
        <select
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          className="rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Severities</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="security">Security</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded border border-neutral-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b bg-neutral-50 uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">IP Address</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {logs.map((log) => (
              <tr key={log._id}>
                <td className="px-4 py-3 whitespace-nowrap text-neutral-500">
                  {formatDateTime(log.createdAt)}
                </td>
                <td className="px-4 py-3 font-medium">{log.userEmail}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded px-2 py-0.5 font-bold ${
                      log.severity === 'security'
                        ? 'bg-red-100 text-red-800'
                        : log.severity === 'warning'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-neutral-100 text-neutral-800'
                    }`}
                  >
                    {log.action}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-neutral-500">{log.ipAddress || '—'}</td>
                <td className="px-4 py-3 text-neutral-700">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
