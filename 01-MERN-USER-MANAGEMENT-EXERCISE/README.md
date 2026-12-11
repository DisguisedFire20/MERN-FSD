# 01-MERN-USER-MANAGEMENT-EXERCISE

REST API for User Management built with Node.js, Express, Mongoose, MongoDB, and `bcryptjs` using a clean layered architecture.

## Project Structure

```text
01-MERN-USER-MANAGEMENT-EXERCISE/
├── config/
│   └── db.js
├── controller/
│   └── userController.js
├── middleware/
│   └── errorMiddleware.js
├── model/
│   └── userSchema.js
├── routes/
│   └── userRoute.js
├── service/
│   └── userServices.js
├── .env
├── .gitignore
├── index.js
├── MERN-FSD User Management.postman_collection.json
├── package.json
└── README.md
```

## Setup Instructions

1. Install dependencies:
   ```zsh
   npm install
   ```
2. Configure `.env` inside `01-MERN-USER-MANAGEMENT-EXERCISE/`:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   ```
   *(Note for macOS users: if macOS AirPlay Receiver occupies port `5000`, either turn off **AirPlay Receiver** in **System Settings → General → AirDrop & Handoff** or set `PORT=5001` in `.env`.)*
3. Start the server:
   ```zsh
   npm start
   ```

## API Endpoints

| Operation | Method | Endpoint | Success Status |
| :--- | :--- | :--- | :---: |
| Health Check | `GET` | `/health` | `200` |
| Create User | `POST` | `/api/users` | `201` |
| Get All Users | `GET` | `/api/users` | `200` |
| Get User by ID | `GET` | `/api/users/:id` | `200` |
| Update User | `PATCH` | `/api/users/:id` | `200` |
| Delete User | `DELETE` | `/api/users/:id` | `200` |
