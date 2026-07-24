FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/shared/package.json packages/shared/
COPY services/cart-service/package.json services/cart-service/
COPY packages/shared packages/shared
COPY services/cart-service services/cart-service
COPY tsconfig.base.json ./
RUN npm install --workspace=@grocery/shared --workspace=@grocery/cart-service
RUN npm run build -w @grocery/shared && npm run build -w @grocery/cart-service
WORKDIR /app/services/cart-service
EXPOSE 4003
CMD ["node", "dist/index.js"]
