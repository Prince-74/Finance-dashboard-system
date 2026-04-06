# Finance Dashboard API

Backend for a finance dashboard with JWT authentication, role-based access control (RBAC), financial record CRUD with soft deletes, and MongoDB aggregation-based analytics.

> Run all commands from the **`backend/`** directory. The repo root also contains a separate **`frontend/`** SPA (see root `README.md`).

## Tech stack

- **Runtime:** Node.js (ES modules)
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Auth:** JWT (Bearer tokens), bcrypt password hashing
- **Validation:** express-validator
- **Config:** dotenv

## Project structure

```
src/
  app.js              # Express app, middleware chain
  server.js           # DB connect + HTTP listen
  config/             # env + Mongo connection
  controllers/        # HTTP request/response only
  services/           # Business logic & aggregations
  models/             # Mongoose schemas
  routes/             # Route wiring + validation rules
  middleware/         # auth, authorize, errors, logging, validate
  utils/              # response helpers, constants, asyncHandler
```

## Setup

1. **Prerequisites:** Node.js 18+, MongoDB running locally or a connection string.

2. **Install dependencies**

   ```bash
   cd backend
   npm install
   ```

3. **Environment**

   Copy `.env.example` to `.env` and adjust values:

   - `PORT` — HTTP port (default `3000`)
   - `MONGODB_URI` — MongoDB connection string
   - `MONGODB_PASSWORD` — optional when `MONGODB_URI` includes `<db_password>` (recommended for Atlas)
   - `JWT_SECRET` — strong secret for signing tokens
   - `JWT_EXPIRES_IN` — e.g. `7d`

   Atlas example:

   ```env
   MONGODB_URI=mongodb+srv://financeDashboardUser:<db_password>@financedashboard.ls0oumi.mongodb.net/?appName=financeDashboard
   MONGODB_PASSWORD=your_actual_password
   ```

   The backend will URL-encode `MONGODB_PASSWORD` automatically, which avoids auth issues when the password contains special characters.

4. **Run**

   ```bash
   npm start
   ```

   For development with auto-restart (Node 18+):

   ```bash
   npm run dev
   ```

5. **Health check**

   `GET http://localhost:3000/health`

## API response format

Success:

```json
{
  "success": true,
  "message": "string",
  "data": {}
}
```

Errors use `success: false` and the same `message` / optional `data` shape from the global error handler.

## Authentication

- Register: `POST /auth/register` — creates a user with role **viewer** (self-service onboarding).
- Login: `POST /auth/login` — returns `{ user, token }`.
- Protected routes: header `Authorization: Bearer <token>`.

Inactive users (`isActive: false`) cannot use the API (login and token use are blocked).

## Role permissions

| Capability | viewer | analyst | admin |
|------------|--------|---------|-------|
| List financial records (own scope) | yes | yes | yes (all users; optional `userId` filter) |
| Dashboard analytics | no | yes (own data) | yes (all data; optional `userId`) |
| Create / update / delete records | no | no | yes |
| User management (`/users`) | no | no | yes |

**Scope rules**

- **viewer / analyst:** Records and analytics are limited to documents where `userId` matches the authenticated user.
- **admin:** Sees all non–soft-deleted records and global aggregates unless `userId` is passed as a query parameter to narrow scope.

## API endpoints

### Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/register` | Register (body: `name`, `email`, `password`) |
| POST | `/auth/login` | Login (body: `email`, `password`) |
| GET | `/auth/me` | Current user (Bearer token required) |

### Users (admin only)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/users` | Create user (`name`, `email`, `password`, `role`, optional `isActive`) |
| GET | `/users` | List users |
| PATCH | `/users/:id` | Update `name`, `role`, and/or `isActive` |

### Financial records

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/records` | All roles | Paginated list; filters: `dateFrom`, `dateTo`, `category`, `type`, `page`, `limit`; admin: `userId` |
| POST | `/records` | Admin | Create (`amount`, `type`, `category`, `date`, `note`, optional `userId` for owner) |
| PUT | `/records/:id` | Admin | Update fields (partial allowed) |
| DELETE | `/records/:id` | Admin | Soft delete (`isDeleted`, `deletedAt`) |

`type` is `income` or `expense`.

### Dashboard (analyst + admin)

All support optional query `userId` (admin only) to scope analytics to one user.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/dashboard/summary` | `totalIncome`, `totalExpense`, `netBalance` |
| GET | `/dashboard/category` | Category + type totals |
| GET | `/dashboard/trends` | Monthly income/expense buckets |
| GET | `/dashboard/recent` | Last 5 transactions |

## Assumptions

1. **Registration** is open and always creates **viewer**; only **admin** can create users with other roles via `POST /users`.
2. **Record ownership:** Admins may set `userId` on create; if omitted, the record is attributed to the admin. Non-admins always own their records.
3. **Soft delete:** Deleted records are excluded from lists and dashboard aggregations; no restore endpoint is implemented.
4. **Date filters** on `GET /records` expect ISO-friendly date strings (validator uses ISO8601).
5. **JWT** stores `sub` (user id) and `role`; role changes take effect on the next login (existing tokens keep old role until expiry unless you add revocation).

## Security notes

- Use a long, random `JWT_SECRET` in production.
- Serve over HTTPS in production; never log tokens or passwords.
- **CORS:** In development, `http://localhost:5173` (Vite) is allowed by default. Set `CORS_ORIGIN` to a comma-separated list for other origins (especially in production).
- Consider rate limiting and helmet for production hardening (not included to keep the stack minimal).
