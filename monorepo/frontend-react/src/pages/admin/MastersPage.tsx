import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { apiClient } from '../../services/apiClient';
import { hi } from '../../i18n/hi';

export function MastersPage() {
  const [siteId, setSiteId] = useState<number | ''>('');
  const { data: sites } = useQuery({
    queryKey: ['sites'],
    queryFn: async () => {
      const r = await apiClient.get<{ id: number; name: string }[]>('/sites');
      return r.data;
    },
  });

  const { data: staff } = useQuery({
    queryKey: ['staff', siteId],
    enabled: siteId !== '',
    queryFn: async () => {
      const r = await apiClient.get('/masters/staff', { params: { site_id: siteId } });
      return r.data;
    },
  });

  const { data: items } = useQuery({
    queryKey: ['items'],
    queryFn: async () => {
      const r = await apiClient.get('/masters/items');
      return r.data;
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-800">{hi.masters}</h1>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-medium mb-2">{hi.staffList}</h2>
        <select
          className="border rounded px-3 py-2 mb-2"
          value={siteId === '' ? '' : String(siteId)}
          onChange={(e) => setSiteId(e.target.value ? Number(e.target.value) : '')}
        >
          <option value="">{hi.site}…</option>
          {sites?.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <pre className="text-xs bg-slate-50 p-2 rounded overflow-auto max-h-48">
          {staff ? JSON.stringify(staff, null, 2) : '—'}
        </pre>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-medium mb-2">{hi.items}</h2>
        <pre className="text-xs bg-slate-50 p-2 rounded overflow-auto max-h-48">
          {items ? JSON.stringify(items, null, 2) : '…'}
        </pre>
      </section>
    </div>
  );
}
