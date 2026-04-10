import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { apiClient } from '../../services/apiClient';
import type { UserRecord, UserRole } from '../../types/User';
import { hi } from '../../i18n/hi';

export function UsersAdminPage() {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const r = await apiClient.get<UserRecord[]>('/users');
      return r.data;
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      await apiClient.post('/users', { name, email, password, role });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      setName('');
      setEmail('');
      setPassword('');
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-800">{hi.users}</h1>

      <form
        className="rounded-lg border border-slate-200 bg-white p-4 grid gap-3 md:grid-cols-2 max-w-3xl"
        onSubmit={(e) => {
          e.preventDefault();
          create.mutate();
        }}
      >
        <input
          placeholder={hi.name}
          className="border rounded px-3 py-2"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder={hi.email}
          className="border rounded px-3 py-2"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder={hi.password}
          className="border rounded px-3 py-2"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <select
          className="border rounded px-3 py-2"
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
        >
          <option value="user">user</option>
          <option value="manager">manager</option>
          <option value="admin">admin</option>
          <option value="super_admin">super_admin</option>
        </select>
        <button
          type="submit"
          className="md:col-span-2 bg-emerald-600 text-white rounded py-2 disabled:opacity-50"
          disabled={create.isPending}
        >
          {hi.save}
        </button>
      </form>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left p-3">{hi.name}</th>
              <th className="text-left p-3">{hi.email}</th>
              <th className="text-left p-3">{hi.role}</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={3} className="p-4 text-slate-500">
                  …
                </td>
              </tr>
            )}
            {users?.map((u) => (
              <tr key={u.id} className="border-t border-slate-100">
                <td className="p-3">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
