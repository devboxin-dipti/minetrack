export type UserRole = 'super_admin' | 'admin' | 'manager' | 'user';

export interface SiteRef {
  id: number;
  name: string;
  type: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  siteId: number | null;
  sites: SiteRef[];
}

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  siteId: number | null;
  siteIds: number[];
}

/** @deprecated Prefer UserRecord — legacy alias */
export type User = UserRecord;
