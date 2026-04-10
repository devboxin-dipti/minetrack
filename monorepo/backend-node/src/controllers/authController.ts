import { Request, Response } from 'express';
import * as authService from '../services/authService';
import { AuthError } from '../services/authService';
import { StatusCodes } from '../constants/api';

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const email = String(req.body?.email ?? '');
    const password = String(req.body?.password ?? '');
    if (!email || !password) {
      res.status(StatusCodes.BAD_REQUEST).json({ error: 'email and password required' });
      return;
    }
    const result = await authService.login(email, password);
    res.status(StatusCodes.OK).json(result);
  } catch (e) {
    if (e instanceof AuthError) {
      res.status(StatusCodes.UNAUTHORIZED).json({ error: e.message });
      return;
    }
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: 'Login failed' });
  }
}

export function logout(_req: Request, res: Response): void {
  res.status(StatusCodes.OK).json({
    message: 'Logout successful — discard the JWT on the client.',
  });
}
