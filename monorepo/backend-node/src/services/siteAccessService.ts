import { Site, UserSiteAccess, type UserRole } from '../models';

export async function resolveAccessibleSiteIds(
  userId: number,
  role: UserRole,
  primarySiteId: number | null
): Promise<number[]> {
  if (role === 'super_admin') {
    const rows = await Site.findAll({ attributes: ['id'] });
    return rows.map((s) => s.get('id') as number);
  }
  const access = await UserSiteAccess.findAll({ where: { userId } });
  const fromJunction = access.map((a) => a.get('siteId') as number);
  const fromPrimary = primarySiteId != null ? [primarySiteId] : [];
  return [...new Set([...fromJunction, ...fromPrimary])];
}

export function canAccessSite(siteIds: number[], siteId: number | undefined, role: UserRole): boolean {
  if (role === 'super_admin') return true;
  if (siteId == null) return false;
  return siteIds.includes(siteId);
}

export function canWriteReports(role: UserRole): boolean {
  return role === 'super_admin' || role === 'admin' || role === 'manager';
}

export function canManageMasters(role: UserRole): boolean {
  return role === 'super_admin' || role === 'admin';
}

export function canManageUsers(role: UserRole): boolean {
  return role === 'super_admin' || role === 'admin';
}
