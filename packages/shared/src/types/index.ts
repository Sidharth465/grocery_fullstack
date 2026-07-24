import type { Role } from '../constants/index.js';

export interface AuthUser {
  sub: string;
  role: Role;
  email: string;
  ver: number;
}

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  message: string;
  data: T;
  meta?: {
    requestId?: string;
    [key: string]: unknown;
  };
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errorCode: string;
  errors?: Array<{ field: string; message: string }>;
  meta?: {
    requestId?: string;
    [key: string]: unknown;
  };
}

export interface ProductDTO {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  price: number;
  mrp?: number;
  currency: string;
  unit: string;
  unitSize: number;
  stock: number;
  isActive: boolean;
  images: string[];
}

export interface CartItemDTO {
  productId: string;
  sku: string;
  name?: string;
  quantity: number;
  unitPrice?: number;
  lineTotal?: number;
  inStock?: boolean;
  images?: string[];
  imageUrl?: string | null;
}

export interface CartDTO {
  id: string;
  userId: string;
  items: CartItemDTO[];
  currency: string;
  subtotal?: number;
  version: number;
}

export interface OrderItemDTO {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  userId: string;
  status: string;
  items: OrderItemDTO[];
  totals: {
    subtotal: number;
    discount: number;
    tax: number;
    deliveryFee: number;
    grandTotal: number;
  };
  currency: string;
}
