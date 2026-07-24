import { Router } from 'express';
import { asyncHandler, requireAdmin, requireAuth } from '@grocery/shared';
import { config } from '../config/index.js';
import { authController } from '../controllers/auth.controller.js';

const authOptions = {
  jwtSecret: config.JWT_ACCESS_SECRET,
  internalApiKey: config.INTERNAL_API_KEY,
  trustGatewayHeaders: true,
};

export const authRouter = Router();

authRouter.post('/register', asyncHandler(authController.register));
authRouter.post('/login', asyncHandler(authController.login));
authRouter.post('/refresh', asyncHandler(authController.refresh));
authRouter.post('/logout', asyncHandler(authController.logout));

authRouter.post('/logout-all', requireAuth(authOptions), asyncHandler(authController.logoutAll));
authRouter.get('/me', requireAuth(authOptions), asyncHandler(authController.me));
authRouter.patch('/me', requireAuth(authOptions), asyncHandler(authController.updateMe));

authRouter.get(
  '/users',
  requireAuth(authOptions),
  requireAdmin(),
  asyncHandler(authController.listUsers),
);
authRouter.patch(
  '/users/:id/role',
  requireAuth(authOptions),
  requireAdmin(),
  asyncHandler(authController.updateRole),
);
