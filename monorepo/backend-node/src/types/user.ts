import type { UserRole } from '../models';

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  siteId?: number | null;
  site_id?: number | null;
  siteIds?: number[];
  site_ids?: number[];
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  siteId?: number | null;
  siteIds?: number[];
}

export interface UserPublic {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  siteId: number | null;
  siteIds: number[];
}
