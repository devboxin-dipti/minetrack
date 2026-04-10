import { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../models';
import { canAccessSite, canManageMasters, canManageUsers, canWriteReports } from '../services/siteAccessService';
import { StatusCodes } from '../constants/api';

function forbidden(res: Response): void {
  res.status(StatusCodes.FORBIDDEN).json({ error: 'Forbidden' });
}

export function requireRoles(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const u = req.authUser;
    if (!u) {
      forbidden(res);
      return;
    }
    if (!roles.includes(u.role)) {
      forbidden(res);
      return;
    }
    next();
  };
}

export function requireMastersAccess(req: Request, res: Response, next: NextFunction): void {
  const u = req.authUser;
  if (!u || !canManageMasters(u.role)) {
    forbidden(res);
    return;
  }
  next();
}

export function requireUserManagement(req: Request, res: Response, next: NextFunction): void {
  const u = req.authUser;
  if (!u || !canManageUsers(u.role)) {
    forbidden(res);
    return;
  }
  next();
}

export function requireReportWrite(req: Request, res: Response, next: NextFunction): void {
  const u = req.authUser;
  if (!u || !canWriteReports(u.role)) {
    forbidden(res);
    return;
  }
  next();
}

/** Ensures query/body site_id is allowed for the user. Pass req.query.site_id or from body. */
export function requireSiteAccess(siteIdGetter: (req: Request) => number | undefined) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const u = req.authUser;
    if (!u) {
      forbidden(res);
      return;
    }
    const siteId = siteIdGetter(req);
    if (!canAccessSite(u.siteIds, siteId, u.role)) {
      forbidden(res);
      return;
    }
    next();
  };
}
