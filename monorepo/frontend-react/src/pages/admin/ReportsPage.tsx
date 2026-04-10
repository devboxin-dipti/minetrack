import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { apiClient } from '../../services/apiClient';
import { hi } from '../../i18n/hi';
import { formatIn, parseIn, todayIso } from '../../utils/date';
import { config } from '../../config';

export function ReportsPage() {
  const [siteId, setSiteId] = useState<number | ''>('');
  const [dateIn, setDateIn] = useState(formatIn(todayIso()));

  const { data: sites } = useQuery({
    queryKey: ['sites'],
    queryFn: async () => {
      const r = await apiClient.get<{ id: number; name: string }[]>('/sites');
      return r.data;
    },
  });

  const iso = parseIn(dateIn) ?? todayIso();

  function downloadPdf() {
    if (siteId === '') return;
    const token = localStorage.getItem('authToken');
    const url = `${config.apiBaseUrl}/pdf/daily-report?site_id=${siteId}&date=${iso}`;
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.blob())
      .then((blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `daily-${siteId}-${iso}.pdf`;
        a.click();
        URL.revokeObjectURL(a.href);
      })
      .catch(() => undefined);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-800">{hi.reports}</h1>
      <div className="flex flex-wrap gap-4 items-end rounded-lg border border-slate-200 bg-white p-4">
        <div>
          <label className="block text-sm text-slate-600 mb-1">{hi.site}</label>
          <select
            className="border rounded px-3 py-2"
            value={siteId === '' ? '' : String(siteId)}
            onChange={(e) => setSiteId(e.target.value ? Number(e.target.value) : '')}
          >
            <option value="">—</option>
            {sites?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">
            {hi.date} (DD/MM/YYYY)
          </label>
          <input
            className="border rounded px-3 py-2"
            value={dateIn}
            onChange={(e) => setDateIn(e.target.value)}
            placeholder="DD/MM/YYYY"
          />
        </div>
        <button
          type="button"
          onClick={downloadPdf}
          disabled={siteId === ''}
          className="bg-emerald-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {hi.downloadPdf}
        </button>
      </div>
    </div>
  );
}
