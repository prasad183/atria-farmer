# Backend API

Express + MongoDB backend for the Atria Farmer mobile app. It provides authentication, task management, attendance tracking, and incident reporting endpoints that align with the React Native frontend.

## Quick Start

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   ```bash
   cp env.example .env
   ```

   Update the values in `.env` to match your local setup:

   | Variable       | Description                                   |
   | -------------- | --------------------------------------------- |
| `PORT`         | Port for the API server (default `5000`)      |
   | `MONGODB_URI`  | MongoDB connection string                     |
   | `JWT_SECRET`   | Secret used to sign JWT access tokens         |
   | `CORS_ORIGINS` | Comma separated list of allowed client origins |

3. **Seed demo data**

   ```bash
   npm run seed
   ```

   The seed script creates default accounts (`rama/farmer123` and `devi/leader123`) and sample tasks that mirror the mobile UI.

4. **Run the API**

   ```bash
   npm run dev
   ```

The server listens on `http://localhost:5000` by default.

## API Overview

All routes are prefixed with `/api`. Send the `Authorization: Bearer <token>` header for protected endpoints.

### Auth

| Method | Endpoint       | Description                         |
| ------ | -------------- | ----------------------------------- |
| POST   | `/auth/login`  | Authenticate with username/password |
| GET    | `/auth/me`     | Fetch profile of the current user   |

### Tasks

| Method | Endpoint                | Description                                         |
| ------ | ----------------------- | --------------------------------------------------- |
| GET    | `/tasks`                | List tasks (filtered by status/date if provided)    |
| GET    | `/tasks/:id`            | Fetch a single task                                 |
| POST   | `/tasks`                | Create a new task (podLeader/admin only)            |
| PATCH  | `/tasks/:id/status`     | Update task status (`pending`, `inProgress`, `completed`) |

### Attendance

| Method | Endpoint            | Description                                            |
| ------ | ------------------- | ------------------------------------------------------ |
| GET    | `/attendance`       | Get attendance for the current (or specified) date     |
| POST   | `/attendance/check-in`  | Check in for today                                   |
| POST   | `/attendance/check-out` | Check out for today                                  |

### Incidents

| Method | Endpoint    | Description                                           |
| ------ | ----------- | ----------------------------------------------------- |
| GET    | `/incidents`| List filed incidents (farmer sees their own reports)  |
| POST   | `/incidents`| Submit a new incident report                          |

## Sample Request

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "rama",
  "password": "farmer123"
}
```

Response:

```json
{
  "token": "<jwt>",
  "user": {
    "id": "66f8d...",
    "name": "Rama Naik",
    "username": "rama",
    "role": "farmer",
    "language": "en"
  }
}
```

Use the returned token for subsequent requests.

## Health Check

`GET /health` returns `{ "status": "ok" }` and does not require authentication.

