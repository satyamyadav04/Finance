# Finance Dashboard - MERN Stack

A full-stack finance data processing and access control system built with MongoDB, Express, React, and Node.js.

This project matches the backend assignment requirements around:
- user and role management
- financial record management
- dashboard summary APIs
- backend access control
- validation and error handling
- persistent data storage

## Project Structure

```text
finance-dashboard-mern/
|-- server/
|   |-- config/
|   |   `-- db.js
|   |-- controllers/
|   |   |-- authController.js
|   |   |-- dashboardController.js
|   |   |-- transactionController.js
|   |   `-- userController.js
|   |-- middleware/
|   |   |-- auth.js
|   |   `-- errorHandler.js
|   |-- models/
|   |   |-- Transaction.js
|   |   `-- User.js
|   |-- routes/
|   |   |-- authRoutes.js
|   |   |-- dashboardRoutes.js
|   |   |-- transactionRoutes.js
|   |   `-- userRoutes.js
|   |-- utils/
|   |   `-- seed.js
|   |-- index.js
|   `-- package.json
|-- client/
|   |-- public/
|   |   `-- index.html
|   |-- src/
|   |   |-- api/
|   |   |   `-- axios.js
|   |   |-- components/
|   |   |   |-- Navbar.jsx
|   |   |   `-- ProtectedRoute.jsx
|   |   |-- context/
|   |   |   `-- AuthContext.jsx
|   |   |-- pages/
|   |   |   |-- Dashboard.jsx
|   |   |   |-- Login.jsx
|   |   |   |-- Transactions.jsx
|   |   |   `-- Users.jsx
|   |   |-- App.jsx
|   |   `-- index.js
|   `-- package.json
`-- README.md
```

## Tech Stack

- Backend: Node.js, Express, Mongoose
- Frontend: React, React Router, Axios, Recharts
- Database: MongoDB
- Authentication: JWT
- Validation: express-validator
- Security extras: rate limiting, password hashing, protected routes

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB if you want to use a local or hosted database

Note:
- In development, the backend can fall back to an in-memory MongoDB instance if `MONGO_URI` is not set or a MongoDB connection is unavailable.

## Setup

### 1. Clone the project

```bash
git clone <your-repo-url>
cd finance-dashboard-mern
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure backend environment

Create a `server/.env` file.

Example:

```env
PORT=5002
MONGO_URI=mongodb://localhost:27017/finance_dashboard
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

Notes:
- The backend defaults to port `5002` in code if `PORT` is not provided.
- The React client proxy is also configured for `http://localhost:5002`.
- In development, `MONGO_URI` can be omitted and the app will attempt to start an in-memory MongoDB instance.

### 4. Seed demo data

```bash
npm run seed
```

This creates:
- 3 demo users
- 30 sample transactions

Demo credentials:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@finance.com | admin123 |
| Analyst | analyst@finance.com | analyst123 |
| Viewer | viewer@finance.com | viewer123 |

### 5. Start the backend

```bash
npm run dev
```

or

```bash
npm start
```

Backend base URL:

```text
http://localhost:5002
```

### 6. Install and start the frontend

```bash
cd ../client
npm install
npm start
```

Frontend URL:

```text
http://localhost:3000
```

## Assignment Mapping

### 1. User and Role Management

Implemented:
- user model with `name`, `email`, `password`, `role`, and `isActive`
- roles: `viewer`, `analyst`, `admin`
- login and current-user endpoints
- admin-only user creation, listing, update, and deletion
- role-based authorization middleware

Current behavior:
- `viewer` can read only their own transactions
- `analyst` can read all transactions and view dashboard summaries
- `admin` can manage users and fully manage transactions

### 2. Financial Records Management

Implemented:
- transaction model with `amount`, `type`, `category`, `date`, `description`, `createdBy`
- create, read, update, and soft delete operations
- filtering by `type`, `category`, `startDate`, `endDate`
- search by description
- pagination on listing

### 3. Dashboard Summary APIs

Implemented:
- total income
- total expenses
- net balance
- category-wise totals
- recent activity
- monthly trends
- weekly trends endpoint

### 4. Access Control Logic

Implemented in backend middleware and route protection:
- unauthenticated users cannot access protected APIs
- viewers cannot create, update, or delete transactions
- analysts can read records and dashboard summaries
- admins have full record and user management access

### 5. Validation and Error Handling

Implemented:
- request validation with `express-validator`
- schema validation with Mongoose
- centralized error handler
- proper status codes for invalid input, unauthorized access, forbidden actions, not found, and server errors

### 6. Data Persistence

Implemented:
- MongoDB via Mongoose
- optional in-memory MongoDB fallback for development

## Role-Based Access Summary

| Action | Viewer | Analyst | Admin |
|--------|--------|---------|-------|
| Login | Yes | Yes | Yes |
| View own transactions | Yes | Yes | Yes |
| View all transactions | No | Yes | Yes |
| View dashboard analytics | No | Yes | Yes |
| Create transaction | No | No | Yes |
| Update transaction | No | No | Yes |
| Delete transaction | No | No | Yes |
| Manage users | No | No | Yes |

## API Reference

### Auth

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Login and return JWT |
| GET | `/api/auth/me` | Authenticated | Get current user |

Example login request:

```json
{
  "email": "admin@finance.com",
  "password": "admin123"
}
```

### Transactions

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/transactions` | Viewer, Analyst, Admin | List transactions |
| GET | `/api/transactions/:id` | Viewer, Analyst, Admin | Get one transaction |
| POST | `/api/transactions` | Admin | Create transaction |
| PUT | `/api/transactions/:id` | Admin | Update transaction |
| DELETE | `/api/transactions/:id` | Admin | Soft delete transaction |

Supported query params for `GET /api/transactions`:
- `type`
- `category`
- `startDate`
- `endDate`
- `search`
- `page`
- `limit`

### Dashboard

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/dashboard/summary` | Analyst, Admin | Summary analytics |
| GET | `/api/dashboard/trends` | Analyst, Admin | Weekly trends for current month |

`GET /api/dashboard/summary` returns:
- `overview`
- `categoryBreakdown`
- `monthlyTrends`
- `recentActivity`

### Users

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/users` | Admin | Create user |
| GET | `/api/users` | Admin | List users |
| GET | `/api/users/:id` | Admin | Get one user |
| PATCH | `/api/users/:id` | Admin | Update role, status, or name |
| DELETE | `/api/users/:id` | Admin | Delete user |

Supported query params for `GET /api/users`:
- `role`
- `isActive`
- `page`
- `limit`

### Health

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/health` | Public | Basic health check |

## Design Decisions and Assumptions

1. Transactions use soft delete through `isDeleted: true` instead of hard deletion.
2. Viewer access is intentionally scoped to records they created.
3. Analyst access includes read access to all transactions plus dashboard analytics.
4. Admin has full write access for transactions and user management.
5. Passwords are hashed with bcrypt before storage.
6. JWT tokens are used for stateless authentication.
7. Rate limiting is applied globally and more strictly on auth routes.
8. The frontend is included for demonstration, but the assignment evaluation is primarily satisfied by the backend.

## Optional Enhancements Already Included

- JWT authentication
- pagination
- search
- soft delete
- rate limiting
- seeded demo data
- frontend integration
- OpenAPI documentation file
- Postman collection
- executable backend tests via `npm test`

## Not Yet Implemented

- refresh tokens
- CSV or PDF export
- Docker setup

## Quick API Test Examples

```bash
curl -X POST http://localhost:5002/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@finance.com\",\"password\":\"admin123\"}"
```

```bash
curl http://localhost:5002/api/transactions \
  -H "Authorization: Bearer TOKEN"
```

```bash
curl http://localhost:5002/api/dashboard/summary \
  -H "Authorization: Bearer TOKEN"
```

## Notes for Evaluation

- The backend structure is intentionally simple and modular.
- The role model is slightly stricter and more concrete than the generic assignment wording.
- The project uses MongoDB for persistence and supports an in-memory fallback in development to reduce setup friction.
- API docs are available in `docs/openapi.yaml` and `docs/postman_collection.json`.
