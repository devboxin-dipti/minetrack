import { hi } from '../../i18n/hi';

export function SettingsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-800">{hi.settings}</h1>
      <p className="text-slate-600">{hi.notifications}</p>
    </div>
  );
}
