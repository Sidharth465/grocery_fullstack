import { createHash } from 'node:crypto';
import {
  ConflictError,
  ERROR_CODES,
  NotFoundError,
  createCache,
  type CacheService,
} from '@grocery/shared';
import { catalogRepository } from '../repositories/catalog.repo.js';
import { writeAuditLog } from '../repositories/audit.repo.js';
import type { ProductInput } from '../validators/catalog.validators.js';
import { config } from '../config/index.js';

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

function listCacheKey(query: Record<string, unknown>): string {
  const normalized = {
    page: Number(query.page) || 1,
    limit: Number(query.limit) || 20,
    category: query.category ?? '',
    q: query.q ?? '',
    minPrice: query.minPrice ?? '',
    maxPrice: query.maxPrice ?? '',
    inStock: query.inStock ?? '',
  };
  const hash = createHash('sha1').update(JSON.stringify(normalized)).digest('hex');
  return `list:${hash}`;
}

export class CatalogService {
  private cache: CacheService | null = null;

  private getCache(): CacheService {
    if (!this.cache) this.cache = createCache('product');
    return this.cache;
  }

  private async invalidateCatalogCache(productId?: string): Promise<void> {
    const cache = this.getCache();
    await Promise.all([
      cache.delByPattern('list:*'),
      cache.delByPattern('category:*'),
      productId ? cache.del(`id:${productId}`) : Promise.resolve(),
    ]);
  }

  async listProducts(query: Record<string, unknown>) {
    const cacheKey = listCacheKey(query);
    const cached = await this.getCache().get<unknown>(cacheKey);
    if (cached) return cached;

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const filter: Record<string, unknown> = { isActive: true };
    if (query.category) filter.categoryId = String(query.category);
    if (query.q) filter.$text = { $search: String(query.q) };
    if (query.minPrice || query.maxPrice) {
      filter.price = {
        ...(query.minPrice ? { $gte: Number(query.minPrice) } : {}),
        ...(query.maxPrice ? { $lte: Number(query.maxPrice) } : {}),
      };
    }
    if (String(query.inStock) === 'true') filter.stock = { $gt: 0 };

    const result = await catalogRepository.listProducts(filter, page, limit);
    const payload = {
      ...result,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    };

    await this.getCache().set(cacheKey, payload, config.CACHE_TTL_SECONDS);
    return payload;
  }

  async product(id: string) {
    const cacheKey = `id:${id}`;
    const cached = await this.getCache().get<Record<string, unknown>>(cacheKey);
    if (cached) return cached;

    const p = await catalogRepository.findProduct(id);
    if (!p) throw new NotFoundError('Product not found', ERROR_CODES.PRODUCT_NOT_FOUND);

    await this.getCache().set(cacheKey, p, config.CACHE_TTL_SECONDS);
    return p;
  }

  async createProduct(input: ProductInput, meta: { requestId?: string; userId?: string }) {
    const product = await catalogRepository.createProduct({
      ...input,
      slug: slugify(input.slug ?? input.name),
    });
    await this.invalidateCatalogCache(product._id.toString());
    void writeAuditLog('PRODUCT_CREATED', product._id.toString(), meta.requestId, meta.userId);
    return product;
  }

  async updateProduct(
    id: string,
    input: Partial<ProductInput>,
    meta: { requestId?: string; userId?: string },
  ) {
    const product = await catalogRepository.updateProduct(id, {
      ...input,
      ...(input.slug || input.name ? { slug: slugify(input.slug ?? input.name!) } : {}),
    });
    if (!product) throw new NotFoundError('Product not found', ERROR_CODES.PRODUCT_NOT_FOUND);
    await this.invalidateCatalogCache(id);
    void writeAuditLog('PRODUCT_UPDATED', id, meta.requestId, meta.userId);
    return product;
  }

  async removeProduct(id: string, meta: { requestId?: string; userId?: string }) {
    const product = await catalogRepository.updateProduct(id, { isActive: false });
    if (!product) throw new NotFoundError('Product not found', ERROR_CODES.PRODUCT_NOT_FOUND);
    await this.invalidateCatalogCache(id);
    void writeAuditLog('PRODUCT_DELETED', id, meta.requestId, meta.userId);
    return product;
  }

  async bulkUpload(inputs: unknown[]) {
    const valid: Record<string, unknown>[] = [];
    const errors: Array<{ index: number; sku?: string; message: string }> = [];
    const { productInputSchema } = await import('../validators/catalog.validators.js');

    inputs.forEach((raw, index) => {
      const parsed = productInputSchema.safeParse(raw);
      if (parsed.success) {
        valid.push({ ...parsed.data, slug: slugify(parsed.data.slug ?? parsed.data.name) });
      } else {
        errors.push({
          index,
          sku:
            typeof raw === 'object' && raw
              ? String((raw as { sku?: unknown }).sku ?? '')
              : undefined,
          message: parsed.error.issues.map((i) => i.message).join(', '),
        });
      }
    });

    try {
      const inserted = valid.length ? await catalogRepository.bulkInsert(valid) : [];
      if (inserted.length > 0) await this.invalidateCatalogCache();
      return { inserted: inserted.length, skipped: errors.length, errors };
    } catch {
      return {
        inserted: 0,
        skipped: valid.length + errors.length,
        errors: [
          ...errors,
          ...valid.map((v, index) => ({ index, sku: String(v.sku), message: 'Duplicate product' })),
        ],
      };
    }
  }

  async categories() {
    const cacheKey = 'category:list';
    const cached = await this.getCache().get<unknown>(cacheKey);
    if (cached) return cached;
    const items = await catalogRepository.listCategories();
    await this.getCache().set(cacheKey, items, config.CACHE_TTL_SECONDS);
    return items;
  }

  async category(id: string) {
    const cacheKey = `category:id:${id}`;
    const cached = await this.getCache().get<Record<string, unknown>>(cacheKey);
    if (cached) return cached;
    const c = await catalogRepository.findCategory(id);
    if (!c) throw new NotFoundError('Category not found', ERROR_CODES.CATEGORY_NOT_FOUND);
    await this.getCache().set(cacheKey, c, config.CACHE_TTL_SECONDS);
    return c;
  }

  async createCategory(input: Record<string, unknown>) {
    try {
      const category = await catalogRepository.createCategory({
        ...input,
        slug: slugify(String(input.slug ?? input.name)),
      });
      await this.invalidateCatalogCache();
      return category;
    } catch {
      throw new ConflictError('Category slug already exists');
    }
  }

  async changeStock(items: Array<{ productId: string; quantity: number }>, direction: 1 | -1) {
    try {
      const result = await catalogRepository.adjustStock(items, direction);
      await Promise.all(items.map((item) => this.invalidateCatalogCache(item.productId)));
      return result;
    } catch (e) {
      if (direction === -1) {
        throw new ConflictError('Insufficient stock', ERROR_CODES.INSUFFICIENT_STOCK);
      }
      throw e;
    }
  }
}

export const catalogService = new CatalogService();
