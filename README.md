# Finance Dashboard

Finance Dashboard is a full-stack application for role-based financial record management and analytics.
It is built as a monorepo with an Express + MongoDB backend and a React + TypeScript frontend.

## Live Links

- Live url: https://zorvyan-finance-dashboard-system.vercel.app
- Backend url: https://finance-dashboard-system-072q.onrender.com
- Repository: https://github.com/Prince-74/Finance-dashboard-system

## Demo Admin Credentials

- Email: testAdmin@example.com
- Password: password123

Use these credentials to log in and verify admin-only features such as user management and full dashboard access.

## Highlights

- JWT authentication with role-aware access control
- Ownership-based data scoping for secure multi-user behavior
- Aggregation-powered analytics for summary, category, trends, and recent activity
- Soft-delete strategy for safer financial record lifecycle management
- Integration tests with in-memory MongoDB for reliable core-flow verification

## Project Overview

The backend focuses on correctness and separation of concerns:
- Authentication with JWT
- Role-based access control (viewer, analyst, admin)
- Financial records with soft delete
- Dashboard aggregations via MongoDB pipelines

The frontend provides a clean interface for login/register, records, dashboard, and user administration.

## Tech Stack

Backend:
- Node.js, Express.js
- MongoDB + Mongoose
- JWT + bcrypt
- express-validator
- Jest + Supertest + mongodb-memory-server

Frontend:
- React (Vite), TypeScript
- Tailwind CSS
- Axios + React Router

## Quick Start

1. Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

3. Health check
```bash
curl http://localhost:3000/health
```

## API Response Format

All endpoints use:
```json
{
  "success": true,
  "message": "string",
  "data": {}
}
```

Errors use `success: false` and include structured details for validation failures.

## API Summary

Auth:
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

Users (admin):
- `POST /users`
- `GET /users`
- `PATCH /users/:id`

Records:
- `GET /records` (all roles, ownership-scoped)
- `POST /records` (admin, analyst)
- `PUT /records/:id` (owner or admin)
- `DELETE /records/:id` (admin, soft delete)

Dashboard (analyst, admin):
- `GET /dashboard/summary`
- `GET /dashboard/category`
- `GET /dashboard/trends`
- `GET /dashboard/recent`

## Role Permissions

| Capability | viewer | analyst | admin |
| --- | --- | --- | --- |
| View records (own scope) | yes | yes | yes/all |
| Dashboard analytics | no | yes/own | yes/all |
| Create/update/delete records | no | no | yes |
| Manage users | no | no | yes |

## Design Decisions & Tradeoffs

1. MongoDB instead of relational database
- Financial records and analytics are document-friendly and evolve quickly with minimal migration friction.
- Tradeoff: fewer strict relational guarantees compared with SQL joins/foreign keys.

2. Layered architecture (controller/service/model)
- Controllers stay thin, services contain business logic, models enforce schema.
- Improves maintainability, testability, and reasoning during reviews.
- Tradeoff: slightly more files/indirection than a compact monolithic route handler style.

3. JWT over server-side sessions
- Stateless auth works well across frontend/backend separation and horizontal scaling.
- Tradeoff: role changes require token refresh (re-login) unless token revocation is added.

4. RBAC + ownership-based access
- Role controls endpoint capability while ownership limits data visibility for non-admin users.
- This combines least privilege with practical admin operations.
- Tradeoff: additional query-scoping logic in services and tests.

5. Soft delete over hard delete
- Preserves recoverability and auditability for financial workflows.
- Tradeoff: all queries must explicitly exclude deleted records (`isDeleted: false`).

6. Aggregation in backend instead of frontend
- Keeps business computation authoritative and avoids large data transfer to clients.
- Ensures consistent totals/trends regardless of client implementation.
- Tradeoff: backend query complexity is higher and must be indexed carefully.

## Assumptions

- Non-admin users can only access their own records.
- Admin has full access across users.
- Analysts are read-only for safety and data integrity.
- Financial records are immutable from unauthorized roles.

## Edge Case Handling

- Analyst attempting to update another user's record: denied by role/ownership checks and returns `403 Forbidden`.
- Viewer attempting to create a record: blocked by RBAC middleware and returns `403 Forbidden`.
- Invalid date filter (`dateFrom`/`dateTo`): rejected by validator and returns `400 Bad Request` with field details.
- Accessing deleted records: excluded from list/dashboard via `isDeleted: false` filters.

## Validation & Error Handling

Validation is enforced at both request and schema layers.

Examples:
- `amount` must be a positive number (`> 0`)
- `type` must be `income` or `expense`
- `category` must be a non-empty string
- `date` must be valid ISO date input
- invalid ObjectIds are rejected early

Custom error classes:
- `ValidationError`
- `AuthError`
- `ForbiddenError`
- `NotFoundError`

Global error middleware maps these errors to proper HTTP status codes and structured responses.

## Audit Logging

A lightweight audit utility logs key actions:
- record created
- record updated
- record deleted
- user role/status changed

Current implementation is console-based and easy to replace with external log sinks.

## Performance Considerations

- MongoDB indexes used on records: `userId`, `date`, `category`, and `type` combinations.
- Aggregation pipelines run in backend to minimize payload size and improve consistency.
- Pagination (`page`, `limit`) prevents unbounded record scans.

## Testing

Run:
```bash
cd backend
npm test
```

Test coverage currently focuses on core flows (auth, records, dashboard). Further expansion planned for service-level validation.

Implemented tests cover:
- Auth flow: register, login, JWT response
- Records flow: create, fetch, ownership restriction
- Dashboard summary aggregation with seeded data

Tests use `mongodb-memory-server` for isolated in-memory integration runs.

## Known Limitations

- No refresh-token / token revocation flow yet.
- Audit logging is local console output only.
- No advanced observability pipeline (structured external logs/tracing).
- CI pipeline is not included in this repository snapshot.
