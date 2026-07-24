FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/shared/package.json packages/shared/
COPY services/auth-service/package.json services/auth-service/
COPY packages/shared packages/shared
COPY services/auth-service services/auth-service
COPY tsconfig.base.json ./
RUN npm install --workspace=@grocery/shared --workspace=@grocery/auth-service
RUN npm run build -w @grocery/shared && npm run build -w @grocery/auth-service
WORKDIR /app/services/auth-service
EXPOSE 4001
CMD ["node", "dist/index.js"]
