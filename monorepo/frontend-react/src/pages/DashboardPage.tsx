import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../services/apiClient';
import { hi } from '../i18n/hi';
import { authService } from '../services/authService';

export function DashboardPage() {
  const user = authService.getStoredUser();
  const { data: sites } = useQuery({
    queryKey: ['sites'],
    queryFn: async () => {
      const r = await apiClient.get<{ id: number; name: string }[]>('/sites');
      return r.data;
    },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-800">{hi.dashboard}</h1>
      <p className="text-slate-600">
        {hi.welcome}, {user?.name ?? '—'}
      </p>
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-medium text-slate-800 mb-2">{hi.sites}</h2>
        <p className="text-slate-600 text-sm">
          {sites?.length ?? '…'} साइट(ें) लोड — आज की रिपोर्ट स्थिति यहाँ दिखाई जा सकती है।
        </p>
      </div>
    </div>
  );
}
