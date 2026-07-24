import { Router } from 'express';
import { asyncHandler, requireAuth } from '@grocery/shared';
import { config } from '../config/index.js';
import { addressController } from '../controllers/address.controller.js';

const authOptions = {
  jwtSecret: config.JWT_ACCESS_SECRET,
  internalApiKey: config.INTERNAL_API_KEY,
  trustGatewayHeaders: true,
};

export const addressRouter = Router();

addressRouter.use(requireAuth(authOptions));

addressRouter.get('/', asyncHandler(addressController.list));
addressRouter.post('/', asyncHandler(addressController.create));
addressRouter.patch('/:id', asyncHandler(addressController.update));
addressRouter.delete('/:id', asyncHandler(addressController.remove));
addressRouter.post('/:id/default', asyncHandler(addressController.setDefault));
