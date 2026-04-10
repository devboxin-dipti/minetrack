import jwt from 'jsonwebtoken';
import { config } from '../config';
import type { UserRole } from '../models';

export interface TokenPayload {
  sub: number;
  role: UserRole;
}

export function signAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, config.secretKey, {
    algorithm: config.algorithm as jwt.Algorithm,
    expiresIn: `${config.accessTokenExpireMinutes}m`,
  });
}

export function verifyAccessToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, config.secretKey, {
    algorithms: [config.algorithm as jwt.Algorithm],
  });
  return decoded as unknown as TokenPayload;
}
