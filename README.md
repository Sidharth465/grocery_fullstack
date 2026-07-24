# FreshGo — Full-Stack Grocery Microservices

End-to-end grocery shopping platform: a **TypeScript microservices backend** behind an API gateway, plus **FreshGo**, an Expo React Native mobile app.

Real auth, catalog, cart, saved addresses, orders, push notifications, and deep links. **Payment is mocked** (COD / UPI / Card demo only — no real charges).

---

## Highlights

- **Microservices** — Auth, Product, Cart, Order + API Gateway
- **Shared library** — `@grocery/shared` (JWT, Redis, errors, logging, rate limits)
- **MongoDB per domain** — separate databases, not one shared schema dump
- **Redis** — distributed rate limiting + product/category cache
- **FreshGo mobile** — auth, browse, cart, address book, checkout, orders, push, deep links
- **Postman collection** — ready for local API testing
- **Optional Nginx / Docker Compose** — production-shaped deployment layout

---

## Architecture

```
┌─────────────┐     ┌──────────────────┐
│  FreshGo    │────▶│  API Gateway     │  :4000
│  (Expo)     │     │  /api/v1/*       │
└─────────────┘     └────────┬─────────┘
                             │
        ┌────────────────────┼────────────────────┐
        ▼                    ▼                    ▼
   Auth :4001          Product :4002         Cart :4003
   grocery_auth        grocery_product       grocery_cart
        │                    │                    │
        │                    ▼                    │
        │              Order :4004 ◀──────────────┘
        │              grocery_order
        ▼
   Addresses (auth DB)     MongoDB + Redis
```

| Service | Port | Responsibility |
|---|---|---|
| Gateway | `4000` | Single public entry, JWT gate, rate limit, proxy |
| Auth | `4001` | Register/login, JWT + refresh rotation, **saved addresses** |
| Product | `4002` | Categories, products, Redis catalog cache |
| Cart | `4003` | Cart CRUD (enriches items from product-service) |
| Order | `4004` | Checkout, order list/detail, cancel |

Shared package: `packages/shared` → compiled to `dist/` and imported as `@grocery/shared`.

---

## Repository layout

```
grocery/
├── packages/shared/          # Internal library (auth, db, errors, redis, logging)
├── services/
│   ├── gateway/
│   ├── auth-service/
│   ├── product-service/
│   ├── cart-service/
│   └── order-service/
├── mobile/                   # FreshGo Expo app
├── nginx/                    # Reverse proxy config (optional)
├── postman/                  # API collection + local environment
├── scripts/                  # seed-catalog, healthcheck
└── docker-compose.yml        # Optional containerized stack
```

---

## Prerequisites

- **Node.js 20+**
- **MongoDB** on `mongodb://127.0.0.1:27017`
- **Redis** on `redis://127.0.0.1:6379`

```bash
# macOS (Homebrew) — start Redis if needed
redis-server /opt/homebrew/etc/redis.conf --daemonize yes
redis-cli ping   # → PONG

# MongoDB (example)
mongod --config /opt/homebrew/etc/mongod.conf
```

---

## Backend quick start

```bash
cp .env.example .env
npm install
npm run build:shared
npm run seed:catalog      # Fruits / Dairy / Snacks + Unsplash images
npm run dev:all           # auth, product, cart, order, gateway
```

Gateway base URL:

```text
http://localhost:4000/api/v1
```

Health:

```bash
./scripts/healthcheck.sh
# or
curl http://localhost:4000/api/v1/health
```

### Useful scripts

| Script | What it does |
|---|---|
| `npm run dev:all` | Build shared + run all services |
| `npm run build:shared` | Compile `@grocery/shared` → `dist/` |
| `npm run seed:catalog` | Seed categories & products with image URLs |
| `npm run mobile` | Start Expo from repo root |

---

## API overview

All paths below are under `/api/v1`.

### Auth

| Method | Path | Auth |
|---|---|---|
| POST | `/auth/register` | public |
| POST | `/auth/login` | public |
| POST | `/auth/refresh` | public |
| POST | `/auth/logout` | body refresh token |
| GET | `/auth/me` | JWT |
| PATCH | `/auth/me` | JWT |

### Addresses (saved to account — survives reinstall)

| Method | Path | Auth |
|---|---|---|
| GET | `/addresses` | JWT |
| POST | `/addresses` | JWT |
| PATCH | `/addresses/:id` | JWT |
| DELETE | `/addresses/:id` | JWT |
| POST | `/addresses/:id/default` | JWT |

### Catalog

| Method | Path | Auth |
|---|---|---|
| GET | `/products` | public |
| GET | `/products/:id` | public |
| POST | `/products` | ADMIN |
| GET | `/categories` | public |

### Cart & orders

| Method | Path | Auth |
|---|---|---|
| GET/POST/PATCH/DELETE | `/cart…` | JWT |
| POST | `/orders/checkout` | JWT |
| GET | `/orders` | JWT |
| GET | `/orders/:id` | JWT |
| POST | `/orders/:id/cancel` | JWT |

Import Postman: [`postman/Grocery-API.postman_collection.json`](postman/Grocery-API.postman_collection.json)  
Environment: [`postman/Grocery-Local.postman_environment.json`](postman/Grocery-Local.postman_environment.json)

### Promote an admin (local)

```js
// mongosh
use grocery_auth
db.users.updateOne(
  { email: 'you@example.com' },
  { $set: { role: 'ADMIN' } }
)
```

---

## Redis usage

| Use case | Where |
|---|---|
| Distributed rate limiting | Gateway + every service |
| Product / category cache | Product service |
| Cache invalidation on writes | Product mutations |

TTL: `CACHE_TTL_SECONDS` (default `60`).

If Redis is down, services fail to start (`ECONNREFUSED 6379`) — start Redis first.

---

## Mobile app (FreshGo)

```bash
cd mobile
cp .env.example .env   # if present, or create .env
npm install
npm start
```

Set API URL in `mobile/.env`:

```bash
# iOS Simulator
EXPO_PUBLIC_API_URL=http://127.0.0.1:4000/api/v1

# Android Emulator
EXPO_PUBLIC_API_URL=http://10.0.2.2:4000/api/v1

# Physical device (same Wi‑Fi as your machine)
EXPO_PUBLIC_API_URL=http://YOUR_LAN_IP:4000/api/v1
```

### App features

- Register / login / logout (JWT + rotating refresh tokens)
- Secure token storage (`expo-secure-store`)
- Home with **Deliver to…** address bar, categories, products
- Search, cart, checkout
- **Saved addresses** (Home / Work) synced to backend
- State / city dropdowns, default address
- Mock payment → place order
- Orders list / detail / cancel
- Push notifications + deep links (`grocery://…`)

More detail: [`mobile/README.md`](mobile/README.md)

### Deep link smoke tests

```bash
# iOS Simulator
xcrun simctl openurl booted grocery://cart
xcrun simctl openurl booted grocery://orders

# Android Emulator
adb shell am start -a android.intent.action.VIEW -d "grocery://cart"
```

---

## Suggested demo flow

1. Start Mongo + Redis  
2. `npm run seed:catalog && npm run dev:all`  
3. Run FreshGo (`cd mobile && npm start` / `npm run android`)  
4. Register → add address → browse → cart → checkout → mock pay  
5. Open order from notification or `grocery://order/<id>`  

---

## Tech stack

**Backend:** Node.js, Express, TypeScript, Mongoose, Zod, Pino, ioredis, JWT, bcrypt, npm workspaces  

**Mobile:** Expo (Router), React Native, Zustand, Reanimated, Secure Store, AsyncStorage  

**Infra:** MongoDB, Redis, optional Nginx + Docker Compose  

---

## Environment

Copy [`.env.example`](.env.example) → `.env` and change secrets before any real deployment:

- `JWT_ACCESS_SECRET`
- `INTERNAL_API_KEY`
- `MONGO_URI` / `REDIS_URL`
- service URLs & ports  

---

## License

Private / learning project — adjust as needed for your use.
