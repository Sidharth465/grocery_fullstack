FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/shared/package.json packages/shared/
COPY services/gateway/package.json services/gateway/
COPY packages/shared packages/shared
COPY services/gateway services/gateway
COPY tsconfig.base.json ./
RUN npm install --workspace=@grocery/shared --workspace=@grocery/gateway
RUN npm run build -w @grocery/shared && npm run build -w @grocery/gateway
WORKDIR /app/services/gateway
EXPOSE 4000
CMD ["node", "dist/index.js"]
