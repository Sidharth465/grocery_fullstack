FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/shared/package.json packages/shared/
COPY services/order-service/package.json services/order-service/
COPY packages/shared packages/shared
COPY services/order-service services/order-service
COPY tsconfig.base.json ./
RUN npm install --workspace=@grocery/shared --workspace=@grocery/order-service
RUN npm run build -w @grocery/shared && npm run build -w @grocery/order-service
WORKDIR /app/services/order-service
EXPOSE 4004
CMD ["node", "dist/index.js"]
