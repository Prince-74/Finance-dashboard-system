# Finance Dashboard — Frontend

Vite + React + TypeScript SPA for the Finance Dashboard API.

## Scripts

- `npm run dev` — dev server (port 5173)
- `npm run build` — production build
- `npm run preview` — preview production build

## Configuration

Copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:3000
```

## Features

- Login / register (new users are **viewers**)
- **Records** — list with filters and pagination; admins can create and soft-delete
- **Dashboard** — summary, categories, monthly trends, recent transactions (**analyst** and **admin**)
- **Users** — create users and change roles (**admin**)

Navigation matches backend RBAC: viewers do not see Dashboard or Users.
