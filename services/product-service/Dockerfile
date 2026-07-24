FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/shared/package.json packages/shared/
COPY services/product-service/package.json services/product-service/
COPY packages/shared packages/shared
COPY services/product-service services/product-service
COPY tsconfig.base.json ./
RUN npm install --workspace=@grocery/shared --workspace=@grocery/product-service
RUN npm run build -w @grocery/shared && npm run build -w @grocery/product-service
WORKDIR /app/services/product-service
EXPOSE 4002
CMD ["node", "dist/index.js"]
