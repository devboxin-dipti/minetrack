import type { UserRole } from '../models';

export interface AuthUserPayload {
  id: number;
  role: UserRole;
  siteIds: number[];
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUserPayload;
    }
  }
}

export {};
