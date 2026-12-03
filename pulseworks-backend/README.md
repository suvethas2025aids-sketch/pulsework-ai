# pulseworks-backend

Express + Mongoose REST API for **PulseWorks AI**, featuring HttpOnly JWT authentication, Admin vs. Member RBAC, Helmet.js security headers, strict origin CORS enforcement, recursive input sanitization, Zod request validation, and global error middleware.

## Quick Start

```bash
cd pulseworks-backend
npm install
npm run seed    # seeds Admin (admin@pulseworks.ai / Admin@1234) & Member accounts + tasks
npm run dev     # starts Express server on http://localhost:4000
```

## Environment Variables

- `PORT` (default `4000`)
- `MONGODB_URI` / `MONGO_URL`
- `CORS_ORIGINS` (comma-separated allowlist, defaults to `http://localhost:5173,http://localhost:3000`)
- `JWT_SECRET` (required in `production`; dev fallback provided locally)
- `JWT_EXPIRES_IN` (default `7d`)
- `JWT_COOKIE_NAME` (default `pulseworks_token`)

## Auth & Admin vs. Member RBAC

- **HttpOnly JWT Cookies**: `POST /api/auth/register` and `POST /api/auth/login` issue signed JWTs in an `HttpOnly`, `SameSite` cookie (`secure: true` in production) and never expose the token or `passwordHash` in JSON responses.
- **Public Registration**: `POST /api/auth/register` always assigns the `"member"` role (ignoring any client-supplied role).
- **Member (`member`)**: Read/create/update tasks, upload attachments, view & update own profile (`/api/auth/me`).
- **Admin (`admin`)**: Full task management including `DELETE /api/tasks/:id` and `DELETE /api/tasks`, plus full user & role administration under `/api/users`.

## API Endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Service and MongoDB health status |
| `POST` | `/api/auth/register` | Public | Register a new `member` account & set HttpOnly JWT cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user & set HttpOnly JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear HttpOnly JWT cookie |
| `GET` / `PATCH` | `/api/auth/me` | Authenticated | View or update own profile & preferences |
| `GET` / `POST` / `PUT` / `PATCH` | `/api/tasks` | Admin, Member | List, inspect, create, or update sanitized tasks |
| `DELETE` | `/api/tasks/:id`, `/api/tasks` | Admin only | Delete a task or clear all workspace tasks |
| `POST` | `/api/upload/attachment` | Admin, Member | Upload attachment |
| `GET` / `POST` / `PUT` / `PATCH` / `DELETE` | `/api/users` | Admin only | Manage workspace users and `admin` / `member` roles |

## Running Tests

```bash
npm test
```
