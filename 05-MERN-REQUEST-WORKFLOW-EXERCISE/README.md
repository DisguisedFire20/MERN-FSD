# Exercise 05 — MERN Request Workflow

Standalone implementation of the request workflow exercise. The `server` and `client` are independent applications; this exercise does not import the earlier exercise projects.

## Workflow

`DRAFT → PENDING → APPROVED | REJECTED | CANCELLED`

- A customer creates a draft, may edit it, then submits it for review. Draft deletion is a soft delete.
- A customer may cancel a pending request. A submitted/cancelled/reviewed request is read-only.
- Administrators do not see drafts. They can approve or reject pending requests; rejection requires remarks.
- The server derives the customer and administrator identities from the signed, HTTP-only authentication cookie. Role checks, ownership, validation, and state-transition conflicts are enforced server-side.

## Run locally

1. Create a MongoDB Atlas database named `mern_fsd_request_workflow` and allow the development machine's IP in Atlas Network Access.
2. Copy `server/.env.example` to `server/.env`, then set `MONGO_URI` to the Atlas connection string and replace `JWT_SECRET` with a long random secret. Keep `.env` private.
3. In `server/`, run `npm install`, then `npm run dev`.
4. In another terminal, run `npm install` and `npm run dev` inside `client/`. Vite proxies `/api` to `http://localhost:5000`.
5. Open the Vite URL printed in the terminal. The first registered account has the `USER` role.
6. To seed an administrator, set `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_AGE` in `server/.env`, then run `npm run create-admin` in `server/`. Admin credentials are never committed.

## API overview

Public endpoints: `GET /health`, `POST /api/auth/register`, `POST /api/auth/login`.

Authenticated endpoints: `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/requests`, `GET /api/requests/my`, `GET /api/requests`, `GET /api/requests/:id`, `PATCH /api/requests/:id`, `PATCH /api/requests/:id/submit`, `PATCH /api/requests/:id/cancel`, `DELETE /api/requests/:id`, and `PATCH /api/requests/:id/status`.

The `my` collection route is mounted before the ID route. The server validates request IDs, checks role/ownership, and returns `409` for stale or invalid lifecycle actions.

## Deployment

- **Render:** create a Node web service from this repository, set the Root Directory to `05-MERN-REQUEST-WORKFLOW-EXERCISE/server`, Build Command `npm install`, Start Command `npm start`. Configure only `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=1d`, and `NODE_ENV=production` in Render. Do not add `ADMIN_*` values there; create the single administrator locally with `npm run create-admin` using the local `server/.env`, then remove `ADMIN_PASSWORD` from that file.
- **Vercel:** import the repository and set Root Directory to `05-MERN-REQUEST-WORKFLOW-EXERCISE/client`; Vercel builds with `npm run build` and outputs `dist`. Before deployment, replace `YOUR-BACKEND` in `client/vercel.json` with the deployed Render host (hostname only, no trailing slash). The `/api` rewrite precedes the SPA fallback so cookie-authenticated calls reach Express.
- The browser calls the Vercel `/api` rewrite, so browser requests remain same-origin and do not require direct cross-origin calls to Render. If you intentionally call the API directly from another origin, set `CORS_ORIGIN` on Render to that exact origin; the server enables credentialed CORS for configured origins. Authentication cookies are `HttpOnly`, `Secure` in production, and `SameSite=Strict`.

## Environment variables

See `server/.env.example` and `client/.env.example`. Never commit real database URIs, passwords, JWT secrets, or admin credentials.

## Current implementation checks

- Client production build: `npm run build` (passed during implementation).
- Client dependency audit: no vulnerabilities reported during implementation.
- Server dependency audit: no vulnerabilities reported after upgrading to patched Mongoose.
- Live Atlas API and deployed browser acceptance checks still require the owner's Atlas/Render/Vercel configuration.
