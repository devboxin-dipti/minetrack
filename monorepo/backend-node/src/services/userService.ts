/**
 * User management — admin/super_admin.
 */

import { Transaction } from 'sequelize';
import { sequelize } from '../models';
import { UserRepository } from '../repositories/userRepository';
import { ErrorMessages, ErrorCodes } from '../constants/errors';
import type { CreateUserInput, UpdateUserInput, UserPublic } from '../types/user';
import { hashPassword } from '../utils/password';
import type { UserRole } from '../models';

export class UserNotFoundError extends Error {
  code: string;
  constructor(message: string = ErrorMessages.USER_NOT_FOUND) {
    super(message);
    this.name = 'UserNotFoundError';
    this.code = ErrorCodes.USER_NOT_FOUND;
  }
}

export class UserAlreadyExistsError extends Error {
  code: string;
  constructor(message: string = ErrorMessages.USER_ALREADY_EXISTS) {
    super(message);
    this.name = 'UserAlreadyExistsError';
    this.code = ErrorCodes.USER_ALREADY_EXISTS;
  }
}

export class UserService {
  private userRepository: UserRepository;

  constructor(userRepository: UserRepository) {
    this.userRepository = userRepository;
  }

  async getUserById(userId: number): Promise<UserPublic> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UserNotFoundError();
    }
    return user;
  }

  async getAllUsers(skip: number = 0, limit: number = 100): Promise<UserPublic[]> {
    return this.userRepository.findAll(skip, limit);
  }

  async createUser(data: CreateUserInput, actorRole: UserRole): Promise<UserPublic> {
    if (data.role === 'super_admin' && actorRole !== 'super_admin') {
      throw new Error('Only super_admin can create super_admin users');
    }
    const existing = await this.userRepository.findByEmail(data.email);
    if (existing) {
      throw new UserAlreadyExistsError();
    }
    const passwordHash = await hashPassword(data.password);
    const payload: CreateUserInput = {
      ...data,
      siteId: data.siteId ?? data.site_id ?? null,
      siteIds: data.siteIds ?? data.site_ids,
    };
    return sequelize.transaction(async (t: Transaction) => {
      return this.userRepository.create(payload, passwordHash, t);
    });
  }

  async updateUser(userId: number, data: UpdateUserInput, actorRole: UserRole): Promise<UserPublic> {
    if (data.role === 'super_admin' && actorRole !== 'super_admin') {
      throw new Error('Only super_admin can assign super_admin role');
    }
    const existing = await this.userRepository.findById(userId);
    if (!existing) {
      throw new UserNotFoundError();
    }
    if (data.email) {
      const byEmail = await this.userRepository.findByEmail(data.email);
      if (byEmail && byEmail.id !== userId) {
        throw new UserAlreadyExistsError();
      }
    }
    const passwordHash =
      data.password != null && data.password.length > 0 ? await hashPassword(data.password) : undefined;
    const updated = await sequelize.transaction(async (t: Transaction) => {
      return this.userRepository.update(userId, data, passwordHash, t);
    });
    if (!updated) {
      throw new UserNotFoundError();
    }
    return updated;
  }

  async deleteUser(userId: number): Promise<void> {
    const existing = await this.userRepository.findById(userId);
    if (!existing) {
      throw new UserNotFoundError();
    }
    await this.userRepository.delete(userId);
  }
}
