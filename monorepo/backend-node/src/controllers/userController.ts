import { Request, Response } from 'express';
import { UserNotFoundError, UserAlreadyExistsError } from '../services/userService';
import { getUserService } from '../dependencies/dependencies';
import { StatusCodes } from '../constants/api';
import { ErrorMessages } from '../constants/errors';
import type { CreateUserInput, UpdateUserInput } from '../types/user';

export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;
    const userService = getUserService(req);
    const users = await userService.getAllUsers(skip, limit);
    res.status(StatusCodes.OK).json(users);
  } catch {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      error: ErrorMessages.INTERNAL_ERROR,
    });
  }
};

export const getUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = parseInt(req.params.userId, 10);
    const userService = getUserService(req);
    const user = await userService.getUserById(userId);
    res.status(StatusCodes.OK).json(user);
  } catch (error) {
    if (error instanceof UserNotFoundError) {
      res.status(StatusCodes.NOT_FOUND).json({ error: ErrorMessages.USER_NOT_FOUND });
    } else {
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: ErrorMessages.INTERNAL_ERROR });
    }
  }
};

export const createUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const actor = req.authUser!;
    const body = req.body as CreateUserInput;
    const userService = getUserService(req);
    const user = await userService.createUser(
      {
        name: body.name,
        email: body.email,
        password: body.password,
        role: body.role,
        siteId: body.site_id ?? body.siteId ?? null,
        siteIds: body.site_ids ?? body.siteIds,
      },
      actor.role
    );
    res.status(StatusCodes.CREATED).json(user);
  } catch (error) {
    if (error instanceof UserAlreadyExistsError) {
      res.status(StatusCodes.CONFLICT).json({ error: ErrorMessages.USER_ALREADY_EXISTS });
    } else if (error instanceof Error && error.message.includes('super_admin')) {
      res.status(StatusCodes.FORBIDDEN).json({ error: error.message });
    } else {
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: ErrorMessages.INTERNAL_ERROR });
    }
  }
};

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = parseInt(req.params.userId, 10);
    const actor = req.authUser!;
    const body = req.body as UpdateUserInput & {
      site_id?: number | null;
      site_ids?: number[];
    };
    const userService = getUserService(req);
    const user = await userService.updateUser(
      userId,
      {
        name: body.name,
        email: body.email,
        password: body.password,
        role: body.role,
        siteId: body.site_id ?? body.siteId,
        siteIds: body.site_ids ?? body.siteIds,
      },
      actor.role
    );
    res.status(StatusCodes.OK).json(user);
  } catch (error) {
    if (error instanceof UserNotFoundError) {
      res.status(StatusCodes.NOT_FOUND).json({ error: ErrorMessages.USER_NOT_FOUND });
    } else if (error instanceof UserAlreadyExistsError) {
      res.status(StatusCodes.CONFLICT).json({ error: ErrorMessages.USER_ALREADY_EXISTS });
    } else if (error instanceof Error && error.message.includes('super_admin')) {
      res.status(StatusCodes.FORBIDDEN).json({ error: error.message });
    } else {
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: ErrorMessages.INTERNAL_ERROR });
    }
  }
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = parseInt(req.params.userId, 10);
    const userService = getUserService(req);
    await userService.deleteUser(userId);
    res.status(StatusCodes.NO_CONTENT).send();
  } catch (error) {
    if (error instanceof UserNotFoundError) {
      res.status(StatusCodes.NOT_FOUND).json({ error: ErrorMessages.USER_NOT_FOUND });
    } else {
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: ErrorMessages.INTERNAL_ERROR });
    }
  }
};
