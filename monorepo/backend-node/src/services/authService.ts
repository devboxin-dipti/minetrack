import { Site, User } from '../models';
import { verifyPassword } from '../utils/password';
import { signAccessToken } from '../utils/jwt';
import { resolveAccessibleSiteIds } from './siteAccessService';
import { Op } from 'sequelize';

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

export async function login(
  email: string,
  password: string
): Promise<{
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    siteId: number | null;
    sites: { id: number; name: string; type: string }[];
  };
}> {
  const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
  if (!user) {
    throw new AuthError('Invalid email or password');
  }
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    throw new AuthError('Invalid email or password');
  }
  const siteIds = await resolveAccessibleSiteIds(user.id, user.role, user.siteId);
  const sites =
    siteIds.length > 0
      ? await Site.findAll({
          where: { id: { [Op.in]: siteIds } },
          attributes: ['id', 'name', 'type'],
          order: [['name', 'ASC']],
        })
      : [];
  const token = signAccessToken({ sub: user.id, role: user.role });
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      siteId: user.siteId,
      sites: sites.map((s) => ({
        id: s.id,
        name: s.name,
        type: s.type,
      })),
    },
  };
}
