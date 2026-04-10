import { NextFunction, Request, Response } from 'express';
import { User } from '../models';
import { verifyAccessToken } from '../utils/jwt';
import { resolveAccessibleSiteIds } from '../services/siteAccessService';
import { StatusCodes } from '../constants/api';

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(StatusCodes.UNAUTHORIZED).json({ error: 'Missing or invalid Authorization header' });
    return;
  }
  const token = header.slice(7);
  try {
    const payload = verifyAccessToken(token);
    const user = await User.findByPk(payload.sub);
    if (!user) {
      res.status(StatusCodes.UNAUTHORIZED).json({ error: 'Invalid token user' });
      return;
    }
    const siteIds = await resolveAccessibleSiteIds(
      user.id,
      user.role,
      user.siteId
    );
    req.authUser = {
      id: user.id,
      role: user.role,
      siteIds,
    };
    next();
  } catch {
    res.status(StatusCodes.UNAUTHORIZED).json({ error: 'Invalid or expired token' });
  }
}
