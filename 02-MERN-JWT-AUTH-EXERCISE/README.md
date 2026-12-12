# 02-MERN-JWT-AUTH-EXERCISE

Standalone JWT authentication and role-based access control REST API built with Node.js, Express, Mongoose, MongoDB, `bcryptjs`, `jsonwebtoken`, and `cookie-parser`.

## Project Structure

```text
02-MERN-JWT-AUTH-EXERCISE/
├── config/
│   └── db.js
├── controller/
│   ├── authController.js
│   └── userController.js
├── middleware/
│   ├── authMiddleware.js
│   └── errorMiddleware.js
├── model/
│   └── userSchema.js
├── postman/
│   └── MERN-FSD-JWT-Auth.postman_collection.json
├── routes/
│   ├── authRoute.js
│   └── userRoute.js
├── scripts/
│   └── createAdmin.js
├── service/
│   ├── authServices.js
│   └── userServices.js
├── utils/
│   └── generateToken.js
├── .env
├── .env.example
├── .gitignore
├── index.js
├── package.json
└── README.md
```

## Setup Instructions

1. Install dependencies:
   ```zsh
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in `MONGO_URI`, a strong 64-byte `JWT_SECRET`, and temporary `ADMIN_*` values:
   ```zsh
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```
3. Create the single admin account (one-time script):
   ```zsh
   npm run create-admin
   ```
   After creating the admin, remove `ADMIN_PASSWORD` from `.env`.
4. Start the server:
   ```zsh
   npm start
   ```
   *(Note on macOS: if AirPlay Receiver occupies port `5000`, turn off **AirPlay Receiver** in **System Settings → General → AirDrop & Handoff** or set `PORT=5001` in `.env`.)*

## API Endpoints

| Operation | Method | Endpoint | Access | Success |
| :--- | :--- | :--- | :--- | :---: |
| Health check | `GET` | `/health` | Public | `200` |
| Register | `POST` | `/api/auth/register` | Public | `201` |
| Login | `POST` | `/api/auth/login` | Public | `200` |
| Logout | `POST` | `/api/auth/logout` | Logged in | `200` |
| Current user | `GET` | `/api/auth/me` | Logged in | `200` |
| Get all users | `GET` | `/api/users` | `ADMIN` only | `200` |
| Get one user | `GET` | `/api/users/:id` | Own profile or `ADMIN` | `200` |
| Update user | `PATCH` | `/api/users/:id` | Own profile or `ADMIN` | `200` |
| Delete user | `DELETE` | `/api/users/:id` | `ADMIN` only | `200` |

> **Note:** JWTs are signed with `{ id }` only and sent strictly inside an `httpOnly`, `sameSite: "strict"` cookie named `token`. `POST /api/users` is intentionally omitted and returns `404 Route not found`.
