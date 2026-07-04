# E-commerce API — NestJS + MongoDB

Assignment project applying the concepts from the 3 sessions:

| # | Session | Where it lives |
|---|---------|----------------|
| 1 | **Project Setup + Database Connection** | `src/main.ts`, `src/app.module.ts` (`MongooseModule.forRootAsync`) |
| 2 | **Authentication Flow + ENV** | `src/auth/*`, `src/config/env.validation.ts`, `.env` |
| 3 | **Decorators, Interceptors, Caching, Loggers** | `src/common/*`, `src/products/products.service.ts` |

## Tech stack
- NestJS 10 + TypeScript
- MongoDB via Mongoose
- JWT auth (Passport) + bcrypt password hashing
- In-memory caching (`@nestjs/cache-manager`)
- class-validator for DTO validation

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and adjust values
cp .env.example .env

# 3. Make sure MongoDB is running (default: mongodb://127.0.0.1:27017/ecommerce)

# 4. Run
npm run start:dev        # watch mode
# or
npm run build && npm run start:prod
```

App runs at `http://localhost:3000/api`.

## Environment variables (`.env`)

| Key | Description |
|-----|-------------|
| `PORT` | HTTP port (default 3000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs (min 8 chars) |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `1d` |
| `CACHE_TTL` | Products list cache duration in seconds |

Env vars are **validated at startup** (`src/config/env.validation.ts`) — the app refuses to boot with a bad config.

## API endpoints

Every response is wrapped in a consistent envelope by the global `TransformInterceptor`.

### Auth
| Method | Route | Access | Body |
|--------|-------|--------|------|
| POST | `/api/auth/register` | Public | `{ name, email, password, role? }` |
| POST | `/api/auth/login` | Public | `{ email, password }` |
| GET  | `/api/auth/me` | Authenticated | — |

### Products
| Method | Route | Access |
|--------|-------|--------|
| GET | `/api/products` | Public (cached) |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` | **Admin only** |
| PATCH | `/api/products/:id` | **Admin only** |
| DELETE | `/api/products/:id` | **Admin only** |

## Concepts demonstrated

- **Custom decorators** — `@Public()`, `@Roles()`, `@CurrentUser()` (`src/common/decorators`)
- **Guards** — global `JwtAuthGuard` (auth) + `RolesGuard` (RBAC)
- **Interceptors** — `LoggingInterceptor` (request logging) + `TransformInterceptor` (response shaping)
- **Caching** — the products list is cached; the log shows `served from DATABASE` then `served from CACHE`, and writes invalidate it
- **Loggers** — Nest `Logger` used in the interceptor, service and exception filter
- **Exception filter** — `HttpExceptionFilter` returns a consistent error envelope

## Quick test (curl)

```bash
# Register an admin
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Khaled","email":"admin@shop.com","password":"secret123","role":"admin"}'

# Login -> copy data.accessToken
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@shop.com","password":"secret123"}'

# Create a product (admin token required)
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"name":"Laptop","price":999,"stock":5,"category":"tech"}'

# List products (public, cached)
curl http://localhost:3000/api/products
```
