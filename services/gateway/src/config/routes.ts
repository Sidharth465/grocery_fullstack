import type { Express } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { config } from '../config/index.js';

export function registerProxies(app: Express): void {
  const common = {
    changeOrigin: true,
    proxyTimeout: 30_000,
    timeout: 30_000,
  };

  // Express strips the mount path before the proxy sees `path`,
  // so we re-prefix each upstream service base path.
  app.use(
    '/api/v1/auth',
    createProxyMiddleware({
      ...common,
      target: config.AUTH_SERVICE_URL,
      pathRewrite: (path) => `/auth${path}`,
    }),
  );

  app.use(
    '/api/v1/addresses',
    createProxyMiddleware({
      ...common,
      target: config.AUTH_SERVICE_URL,
      pathRewrite: (path) => `/addresses${path}`,
    }),
  );

  app.use(
    '/api/v1/products',
    createProxyMiddleware({
      ...common,
      target: config.PRODUCT_SERVICE_URL,
      pathRewrite: (path) => `/products${path}`,
    }),
  );

  app.use(
    '/api/v1/categories',
    createProxyMiddleware({
      ...common,
      target: config.PRODUCT_SERVICE_URL,
      pathRewrite: (path) => `/categories${path}`,
    }),
  );

  app.use(
    '/api/v1/cart',
    createProxyMiddleware({
      ...common,
      target: config.CART_SERVICE_URL,
      pathRewrite: (path) => `/cart${path}`,
    }),
  );

  app.use(
    '/api/v1/orders',
    createProxyMiddleware({
      ...common,
      target: config.ORDER_SERVICE_URL,
      pathRewrite: (path) => `/orders${path}`,
    }),
  );
}
