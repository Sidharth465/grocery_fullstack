import type { Request, Response } from 'express';
import { sendSuccess, ValidationError } from '@grocery/shared';
import { catalogService } from '../services/catalog.service.js';
import { categoryInputSchema, productInputSchema, stockItemsSchema } from '../validators/catalog.validators.js';
const parse = <T>(schema: { safeParse: (v: unknown) => { success: boolean; data?: T; error?: { issues: Array<{ path: PropertyKey[]; message: string }> } } }, value: unknown): T => { const r = schema.safeParse(value); if (!r.success) throw new ValidationError('Validation failed', r.error!.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))); return r.data!; };
export class CatalogController {
  listProducts = async (req: Request, res: Response) => sendSuccess(res, await catalogService.listProducts(req.query), 'Products fetched');
  product = async (req: Request, res: Response) => sendSuccess(res, await catalogService.product(req.params.id!), 'Product fetched');
  createProduct = async (req: Request, res: Response) => sendSuccess(res, await catalogService.createProduct(parse(productInputSchema, req.body), { requestId: req.id, userId: req.user?.sub }), 'Product created', 201);
  updateProduct = async (req: Request, res: Response) => sendSuccess(res, await catalogService.updateProduct(req.params.id!, parse(productInputSchema.partial(), req.body), { requestId: req.id, userId: req.user?.sub }), 'Product updated');
  removeProduct = async (req: Request, res: Response) => sendSuccess(res, await catalogService.removeProduct(req.params.id!, { requestId: req.id, userId: req.user?.sub }), 'Product deleted');
  bulk = async (req: Request, res: Response) => { const list = Array.isArray(req.body) ? req.body : req.body?.products; if (!Array.isArray(list)) throw new ValidationError('products must be an array'); sendSuccess(res, await catalogService.bulkUpload(list), 'Bulk upload completed'); };
  stock = async (req: Request, res: Response) => {
    const p = (await catalogService.product(req.params.id!)) as {
      _id: { toString(): string } | string;
      sku: string;
      name: string;
      price: number;
      stock: number;
      isActive: boolean;
    };
    const productId = typeof p._id === 'string' ? p._id : p._id.toString();
    sendSuccess(
      res,
      {
        productId,
        sku: p.sku,
        name: p.name,
        price: p.price,
        stock: p.stock,
        isActive: p.isActive,
      },
      'Stock fetched',
    );
  };
  decrement = async (req: Request, res: Response) => sendSuccess(res, await catalogService.changeStock(parse(stockItemsSchema, req.body).items, -1), 'Stock decremented');
  restock = async (req: Request, res: Response) => sendSuccess(res, await catalogService.changeStock(parse(stockItemsSchema, req.body).items, 1), 'Stock restocked');
  categories = async (_req: Request, res: Response) => sendSuccess(res, await catalogService.categories(), 'Categories fetched');
  category = async (req: Request, res: Response) => sendSuccess(res, await catalogService.category(req.params.id!), 'Category fetched');
  createCategory = async (req: Request, res: Response) => sendSuccess(res, await catalogService.createCategory(parse(categoryInputSchema, req.body)), 'Category created', 201);
}
export const catalogController = new CatalogController();
