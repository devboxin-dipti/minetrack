/**
 * User persistence via Sequelize.
 */

import { Transaction } from 'sequelize';
import { User, UserSiteAccess } from '../models';
import type { CreateUserInput, UpdateUserInput, UserPublic } from '../types/user';

function toPublic(user: User, siteIds: number[]): UserPublic {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    siteId: user.siteId,
    siteIds,
  };
}

async function loadSiteIdsForUser(userId: number, primarySiteId: number | null): Promise<number[]> {
  const rows = await UserSiteAccess.findAll({ where: { userId } });
  const j = rows.map((r) => r.siteId);
  const p = primarySiteId != null ? [primarySiteId] : [];
  return [...new Set([...j, ...p])];
}

export class UserRepository {
  async findById(id: number): Promise<UserPublic | null> {
    const user = await User.findByPk(id);
    if (!user) return null;
    const siteIds = await loadSiteIdsForUser(user.id, user.siteId);
    return toPublic(user, siteIds);
  }

  async findByEmail(email: string): Promise<User | null> {
    return User.findOne({ where: { email: email.trim().toLowerCase() } });
  }

  async findAll(skip: number, limit: number): Promise<UserPublic[]> {
    const rows = await User.findAll({ offset: skip, limit, order: [['id', 'ASC']] });
    const out: UserPublic[] = [];
    for (const user of rows) {
      const siteIds = await loadSiteIdsForUser(user.id, user.siteId);
      out.push(toPublic(user, siteIds));
    }
    return out;
  }

  async create(data: CreateUserInput, passwordHash: string, transaction?: Transaction): Promise<UserPublic> {
    const user = await User.create(
      {
        name: data.name,
        email: data.email.trim().toLowerCase(),
        passwordHash,
        role: data.role,
        siteId: data.siteId ?? null,
      },
      { transaction }
    );
    const siteIds = data.siteIds ?? [];
    if (siteIds.length > 0) {
      await UserSiteAccess.bulkCreate(
        siteIds.map((siteId) => ({ userId: user.id, siteId })),
        { transaction }
      );
    }
    const merged = [...new Set([...(data.siteId != null ? [data.siteId] : []), ...siteIds])];
    return toPublic(user, merged);
  }

  async update(
    userId: number,
    data: UpdateUserInput,
    passwordHash: string | undefined,
    transaction?: Transaction
  ): Promise<UserPublic | null> {
    const user = await User.findByPk(userId);
    if (!user) return null;
    await user.update(
      {
        ...(data.name != null ? { name: data.name } : {}),
        ...(data.email != null ? { email: data.email.trim().toLowerCase() } : {}),
        ...(passwordHash != null ? { passwordHash } : {}),
        ...(data.role != null ? { role: data.role } : {}),
        ...(data.siteId !== undefined ? { siteId: data.siteId } : {}),
      },
      { transaction }
    );
    if (data.siteIds != null) {
      await UserSiteAccess.destroy({ where: { userId }, transaction });
      if (data.siteIds.length > 0) {
        await UserSiteAccess.bulkCreate(
          data.siteIds.map((siteId) => ({ userId, siteId })),
          { transaction }
        );
      }
    }
    await user.reload({ transaction });
    const siteIds = await loadSiteIdsForUser(user.id, user.siteId);
    return toPublic(user, siteIds);
  }

  async delete(userId: number): Promise<boolean> {
    const n = await User.destroy({ where: { id: userId } });
    return n > 0;
  }
}
