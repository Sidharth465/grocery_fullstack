export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  role?: string;
};

export type Category = {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string | null;
};

export type Product = {
  id: string;
  sku?: string;
  name: string;
  description?: string;
  price: number;
  mrp?: number | null;
  unit?: string;
  unitSize?: number;
  stock: number;
  images?: string[];
  imageUrl?: string;
  categoryId?: string;
  isActive?: boolean;
};

export type CartItem = {
  productId: string;
  sku: string;
  quantity: number;
  name?: string;
  unitPrice?: number;
  lineTotal?: number;
  stock?: number;
  images?: string[];
  imageUrl?: string | null;
};

export type Cart = {
  id?: string;
  userId?: string;
  items: CartItem[];
  currency?: string;
  version?: number;
  subtotal?: number;
};

export type Address = {
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type OrderItem = {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type Order = {
  id: string;
  orderNumber?: string;
  status: string;
  items: OrderItem[];
  totals?: {
    subtotal: number;
    discount: number;
    tax: number;
    deliveryFee: number;
    grandTotal: number;
  };
  currency?: string;
  deliveryAddress?: Address;
  payment?: { status?: string };
  createdAt?: string;
};

export type AuthResponse = {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: string | number;
  tokenType: string;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
  errorCode?: string;
};

export type Paginated<T> = {
  items: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};
