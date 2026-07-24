import { ConflictError, ERROR_CODES, NotFoundError } from '@grocery/shared';
import { config } from '../config/index.js';
import { cartRepository } from '../repositories/cart.repo.js';

type Product = {
  productId?: string;
  id?: string;
  _id?: string;
  sku: string;
  name: string;
  price: number;
  stock: number;
  isActive: boolean;
  images?: string[];
};

async function product(productId: string, requestId?: string): Promise<Product> {
  const response = await fetch(`${config.PRODUCT_SERVICE_URL}/products/${productId}`, {
    headers: {
      'x-internal-key': config.INTERNAL_API_KEY,
      'x-request-id': requestId ?? crypto.randomUUID(),
    },
  });
  if (!response.ok) {
    throw new NotFoundError('Product not found', ERROR_CODES.PRODUCT_NOT_FOUND);
  }
  const body = (await response.json()) as { data: Product };
  if (!body.data.isActive) {
    throw new NotFoundError('Product not found', ERROR_CODES.PRODUCT_NOT_FOUND);
  }
  return body.data;
}

export class CartService {
  private async enrich(
    cart: NonNullable<Awaited<ReturnType<typeof cartRepository.getOrCreate>>>,
    requestId?: string,
  ) {
    const items = await Promise.all(
      cart.items.map(async (item) => {
        const p = await product(item.productId.toString(), requestId);
        const images = Array.isArray(p.images) ? p.images.map(String) : [];
        return {
          productId: item.productId.toString(),
          sku: item.sku,
          quantity: item.quantity,
          name: p.name,
          unitPrice: p.price,
          stock: p.stock,
          lineTotal: p.price * item.quantity,
          images,
          imageUrl: images[0] ?? null,
          addedAt: item.addedAt,
          updatedAt: item.updatedAt,
        };
      }),
    );
    return {
      id: cart._id.toString(),
      userId: cart.userId.toString(),
      currency: cart.currency,
      version: cart.version,
      items,
    };
  }

  async get(userId: string, requestId?: string) {
    return this.enrich(await cartRepository.getOrCreate(userId), requestId);
  }

  async add(userId: string, productId: string, quantity: number, requestId?: string) {
    const p = await product(productId, requestId);
    if (p.stock < quantity) {
      throw new ConflictError('Insufficient stock', ERROR_CODES.INSUFFICIENT_STOCK);
    }

    await cartRepository.getOrCreate(userId);

    const cart =
      (await cartRepository.add(userId, productId, p.sku, quantity)) ??
      (await cartRepository.setQuantity(userId, productId, quantity));

    if (!cart) {
      throw new ConflictError('Unable to update cart');
    }
    return this.enrich(cart, requestId);
  }

  async setQuantity(userId: string, productId: string, quantity: number, requestId?: string) {
    const p = await product(productId, requestId);
    if (p.stock < quantity) {
      throw new ConflictError('Insufficient stock', ERROR_CODES.INSUFFICIENT_STOCK);
    }
    const cart = await cartRepository.setQuantity(userId, productId, quantity);
    if (!cart) throw new NotFoundError('Cart item not found');
    return this.enrich(cart, requestId);
  }

  async remove(userId: string, productId: string, requestId?: string) {
    return this.enrich(
      (await cartRepository.remove(userId, productId)) ?? (await cartRepository.getOrCreate(userId)),
      requestId,
    );
  }

  async clear(userId: string) {
    return cartRepository.clear(userId);
  }

  async summary(userId: string, requestId?: string) {
    const cart = await this.enrich(await cartRepository.getOrCreate(userId), requestId);
    return {
      ...cart,
      subtotal: cart.items.reduce((sum, item) => sum + item.lineTotal, 0),
    };
  }
}

export const cartService = new CartService();
