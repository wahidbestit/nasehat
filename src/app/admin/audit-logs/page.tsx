'use client';

import { useState, useEffect } from 'react';
import { History, ShieldCheck, User, Clock, Loader2 } from 'lucide-react';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLogs() {
      try {
        const res = await fetch('/api/admin/audit-logs');
        if (res.ok) {
          const data = await res.json();
          setLogs(data.logs || []);
        }
      } catch (err) {
        console.error('Error fetching logs', err);
      } finally {
        setLoading(false);
      }
    }
    fetchLogs();
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
          Audit Trail Aktivitas Sistem
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Catatan riwayat aktivitas login admin, perubahan master data, konfigurasi program studi, dan pengelolaan akun
        </p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center">
            <span className="relative mx-auto flex h-12 w-12 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-blue-100/70" />
              <Loader2 className="relative h-6 w-6 animate-spin text-blue-600" />
            </span>
            <p className="mt-3 text-xs font-semibold text-slate-500">Memuat audit log...</p>
          </div>
        ) : logs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Aktor</th>
                  <th className="px-4 py-3">Aksi</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Detail Aktivitas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="transition-colors duration-150 hover:bg-blue-50/40"
                  >
                    <td className="px-4 py-3 text-slate-500 font-mono text-[11px]">
                      {new Date(log.createdAt).toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-slate-900 block text-xs">
                        {log.admin ? log.admin.fullName : 'Sistem / Anonim'}
                      </span>
                      {log.admin && <span className="text-slate-400 block text-[10px]">@{log.admin.username}</span>}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-blue-900 text-xs">
                      {log.action}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {log.targetType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-xs">
                      {log.details || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center text-slate-400">
            <History className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-semibold">Belum ada riwayat aktivitas yang tercatat.</p>
          </div>
        )}
      </div>
    </div>
  );
}
