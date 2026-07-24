import type { Request, Response } from 'express';
import { sendSuccess, ValidationError } from '@grocery/shared';
import { authService } from '../services/auth.service.js';
import {
  loginSchema,
  refreshSchema,
  registerSchema,
  updateProfileSchema,
  updateRoleSchema,
} from '../validators/auth.validators.js';

function requestMeta(req: Request) {
  return {
    requestId: req.id,
    userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null,
    ip: req.ip ?? null,
  };
}

export class AuthController {
  register = async (req: Request, res: Response) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ValidationError(
        'Validation failed',
        parsed.error.issues.map((i) => ({
          field: i.path.join('.') || 'body',
          message: i.message,
        })),
      );
    }
    const result = await authService.register(parsed.data, requestMeta(req));
    sendSuccess(res, result, 'Registered successfully', 201);
  };

  login = async (req: Request, res: Response) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ValidationError(
        'Validation failed',
        parsed.error.issues.map((i) => ({
          field: i.path.join('.') || 'body',
          message: i.message,
        })),
      );
    }
    const result = await authService.login(parsed.data, requestMeta(req));
    sendSuccess(res, result, 'Logged in successfully');
  };

  refresh = async (req: Request, res: Response) => {
    const parsed = refreshSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ValidationError(
        'Validation failed',
        parsed.error.issues.map((i) => ({
          field: i.path.join('.') || 'body',
          message: i.message,
        })),
      );
    }
    const result = await authService.refresh(parsed.data.refreshToken, requestMeta(req));
    sendSuccess(res, result, 'Token refreshed');
  };

  logout = async (req: Request, res: Response) => {
    const parsed = refreshSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ValidationError(
        'Validation failed',
        parsed.error.issues.map((i) => ({
          field: i.path.join('.') || 'body',
          message: i.message,
        })),
      );
    }
    const result = await authService.logout(parsed.data.refreshToken, req.id);
    sendSuccess(res, result, 'Logged out');
  };

  logoutAll = async (req: Request, res: Response) => {
    const result = await authService.logoutAll(req.user!.sub, req.id);
    sendSuccess(res, result, 'Logged out from all sessions');
  };

  me = async (req: Request, res: Response) => {
    const user = await authService.getMe(req.user!.sub);
    sendSuccess(res, user, 'Profile fetched');
  };

  updateMe = async (req: Request, res: Response) => {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ValidationError(
        'Validation failed',
        parsed.error.issues.map((i) => ({
          field: i.path.join('.') || 'body',
          message: i.message,
        })),
      );
    }
    const user = await authService.updateMe(req.user!.sub, parsed.data);
    sendSuccess(res, user, 'Profile updated');
  };

  listUsers = async (req: Request, res: Response) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const result = await authService.listUsers(page, limit);
    sendSuccess(res, result, 'Users fetched');
  };

  updateRole = async (req: Request, res: Response) => {
    const parsed = updateRoleSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ValidationError(
        'Validation failed',
        parsed.error.issues.map((i) => ({
          field: i.path.join('.') || 'body',
          message: i.message,
        })),
      );
    }
    const user = await authService.updateRole(
      String(req.params.id),
      parsed.data.role,
      req.user!.sub,
      req.id,
    );
    sendSuccess(res, user, 'Role updated');
  };
}

export const authController = new AuthController();
