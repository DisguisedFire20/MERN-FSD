# Exercise 05 verification tracker

Use this tracker with the trainer's `MERN-FSD_05_Request_Workflow_Problem_Statement.pdf`, Section 8. A checkbox is intentionally **not** marked complete until the case has actually been run against the stated environment and its response/UI has been checked. Current status: **not run** (no Atlas `server/.env`, no Postman collection, and no browser test credentials were present in the project at audit time).

## Before testing

1. In `server/`, copy `.env.example` to `.env`; set the Atlas URI for database `mern_fsd_request_workflow` and a private random `JWT_SECRET`. Add local admin seed variables only for the one-time script.
2. Run `npm ci` and `npm run dev` in `server/`; verify `GET http://localhost:5000/health`.
3. Run `npm run create-admin` once with the local admin variables, then remove `ADMIN_PASSWORD` from `.env`. Register USER A and USER B in the client. Never use real credentials in screenshots or commit `.env`.
4. For API cases, use Postman against `http://localhost:5000`; prefix request paths below with `/api`. Keep separate cookie jars/collections for USER A, USER B, and ADMIN, and log in as the required identity before each request. Follow the PDF's numbered API cases for exact request bodies and expected response text.
5. For browser cases, use one normal profile for USER A and a private profile for ADMIN; create USER B separately when needed. Keep DevTools Network open. To test “offline”, use DevTools Network > Offline and restore it immediately afterward.

## API acceptance cases (PDF Section 8.1)

| # | Scenario to execute | Status |
|---:|---|---|
| 1 | Public health endpoint returns 200. | ☑ Passed on Render: HTTP 200, `{"success":true,"message":"Server is healthy"}` (2026-12-18). |
| 2 | Register USER A/B, seed ADMIN, and log in as each role. | ☐ Not run |
| 3 | USER A creates a draft while body includes forged `status` and `user`; server uses A and DRAFT. | ☐ Not run |
| 4 | ADMIN attempts to create a request; expect 403 USER-role message. | ☐ Not run |
| 5 | Invalid loan type, amount bounds, tenure bounds/fraction, short purpose, and missing field each return 400 validation errors. | ☐ Not run |
| 6 | A's `/requests/my` includes A's draft. | ☐ Not run |
| 7 | ADMIN `/requests` excludes drafts. | ☐ Not run |
| 8 | ADMIN opens A's draft; expect 404 Request not found. | ☐ Not run |
| 9 | USER B opens A's draft; expect 403 owner-access message. | ☐ Not run |
| 10 | A edits a draft; expect 200 Draft updated successfully. | ☐ Not run |
| 11 | Edit body containing server-owned/unknown keys and an empty body; expect the specified 400 messages. | ☐ Not run |
| 12 | B edits/submits A's draft; expect 403 owner message. | ☐ Not run |
| 13 | A submits a draft; expect PENDING and `submittedAt`. | ☐ Not run |
| 14 | Submit the same request again; expect 409 DRAFT-only message. | ☐ Not run |
| 15 | Edit PENDING request; expect 409 DRAFT-only message. | ☐ Not run |
| 16 | Discard PENDING request; expect 409 DRAFT-only message. | ☐ Not run |
| 17 | ADMIN list includes PENDING request with safe populated requester fields, no password. | ☐ Not run |
| 18 | ADMIN edits PENDING request; expect 403 owner message. | ☐ Not run |
| 19 | USER calls decision endpoint; expect 403 ADMIN-role message. | ☐ Not run |
| 20 | Invalid decision status and reject without remarks each return the specified 400 message. | ☐ Not run |
| 21 | ADMIN approves a PENDING request; verify reviewer ID and review timestamp. | ☐ Not run |
| 22 | Re-approve and owner-cancel an APPROVED request; each returns the corresponding 409. | ☐ Not run |
| 23 | ADMIN rejects a separate PENDING request with remarks; verify REJECTED. | ☐ Not run |
| 24 | Owner cancels another PENDING request; verify CANCELLED. | ☐ Not run |
| 25 | ADMIN list retains CANCELLED request; attempting to decide it returns 409. | ☐ Not run |
| 26 | Owner discards a DRAFT; expect 200 and soft-delete response. | ☐ Not run |
| 27 | Discarded request detail is 404 and it is absent from `/my`. | ☐ Not run |
| 28 | B discards A's draft; expect 403 owner message. | ☐ Not run |
| 29 | Malformed ID returns 400; valid unknown ID returns 404. | ☐ Not run |
| 30 | Deleting APPROVED returns 409; unknown route returns 404 Route not found. | ☐ Not run |

## Browser acceptance cases (PDF Section 8.2)

| # | Scenario to execute | Status |
|---:|---|---|
| 1 | USER A opens Requests with no data; empty state and New request appear. | ☐ Not run |
| 2 | Submit empty and invalid new-request forms; field errors appear and no API request is sent. | ☐ Not run |
| 3 | Save valid draft; detail opens with DRAFT badge and Edit/Submit/Discard actions. | ☐ Not run |
| 4 | Refresh detail; server-fetched data remains. | ☐ Not run |
| 5 | List filters show draft under All and DRAFT, not PENDING. | ☐ Not run |
| 6 | Edit amount succeeds and re-fetches; invalid tenure is rejected without a request. | ☐ Not run |
| 7 | Submit confirmation No sends nothing; Yes submits and displays PENDING/Cancel only. | ☐ Not run |
| 8 | Create and confirm discard of another draft; return to list with “Draft discarded.” and hidden draft. | ☐ Not run |
| 9 | ADMIN Requests shows A's PENDING request and requester details, no drafts/New button. | ☐ Not run |
| 10 | ADMIN opens `/requests/new`; Not allowed appears. | ☐ Not run |
| 11 | ADMIN opens PENDING detail; remarks and Approve/Reject actions appear. | ☐ Not run |
| 12 | Reject with empty remarks; error appears and no request is sent. | ☐ Not run |
| 13 | Reject with remarks and confirm; status/reviewer/time/remarks appear and actions disappear. | ☐ Not run |
| 14 | USER A refreshes the rejected detail; sees rejection and remarks with no actions. | ☐ Not run |
| 15 | Stale admin approval after owner cancels: 409 remains visible and detail re-fetches as CANCELLED. | ☐ Not run |
| 16 | Stale owner cancellation after admin approves: 409 remains visible and detail re-fetches as APPROVED. | ☐ Not run |
| 17 | ADMIN sees CANCELLED request listed read-only. | ☐ Not run |
| 18 | ADMIN status filters work and have no DRAFT option. | ☐ Not run |
| 19 | USER B opens A's request URL; owner-access error appears. | ☐ Not run |
| 20 | ADMIN opens a DRAFT URL; 404 with link to requests appears. | ☐ Not run |
| 21 | Open malformed `/requests/123`; Invalid request id appears. | ☐ Not run |
| 22 | Remove cookie and act; 401 redirects to login with session-expired message. | ☐ Not run |
| 23 | Offline action displays server-unreachable message without crashing. | ☐ Not run |
| 24 | Double-click Submit; only one API request is sent. | ☐ Not run |
| 25 | Log out then press Back; protected content is not exposed. | ☐ Not run |
| 26 | Repeat PDF browser cases 1, 3, 7, 9, 13, 15 against production. | ☐ Not run |
| 27 | Production Network/Cookies: Vercel `/api` calls; token cookie HttpOnly, Secure, SameSite Strict, Vercel domain. | ☐ Not run |
| 28 | Production refresh on `/requests` and `/requests/:id`; no Vercel 404. | ☐ Not run |

## Atlas and production checks

Executed production smoke checks on 2026-12-18: Render `GET /health` returned HTTP 200 and the expected JSON; unauthenticated Render `GET /api/requests` returned HTTP 401 with `Not authorized, please login`. The unauthenticated request is an additional auth smoke check, not one of the numbered 30 acceptance cases. No login was performed, so no cookie attributes were observed in the live response.

- [ ] In Compass, connect using the private Atlas URI and open `mern_fsd_request_workflow`; verify `users` and `requests` collections.
- [ ] Verify a fresh draft has `status: DRAFT`, `isDeleted: false`, and no submit/review timestamps.
- [ ] Verify submitted, decided, cancelled, and discarded record fields against PDF Section 9; a discarded record must remain stored with `isDeleted: true` and `deletedAt`.
- [ ] Verify exactly one ADMIN exists and stored passwords are bcrypt hashes. Do not paste credentials or URIs into this tracker.
- [ ] Verify Render `/health`, Vercel frontend load/login/logout, API proxy calls, and production cookie attributes after deploying the latest commit.
- [ ] Verify GitHub main contains the changes and no `.env`, secrets, credentials, or `node_modules`.
