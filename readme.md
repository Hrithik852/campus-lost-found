# Campus Lost & Found

A campus lost-and-found portal for reporting items, finding likely matches, and coordinating verified returns.

## Overview

Students can post LOST or FOUND reports, browse active listings, and receive match suggestions. A student who recognizes a FOUND item can submit a claim by answering a private verification question. The finder, or a campus administrator for an item handed to Security, can review claims and arrange a PIN-verified handover.

## Features

- **Item reports:** Create LOST or FOUND reports with category, campus zone, event time, description, color, brand, and an optional photo.
- **Search and filtering:** Browse reports by type, category, zone, status, and search text with pagination.
- **Match suggestions:** Preview potential matches while drafting a report and view ranked matches on item details.
- **Claim verification:** Submit an answer to a FOUND item's verification question. Link a claim to the claimant's own LOST report when relevant.
- **Return workflow:** Approve one claim, reject competing pending claims, and verify pickup using a six-digit PIN.
- **Security Desk support:** Assign a FOUND item to campus Security so an ADMIN can manage its claims and handover.
- **Notifications:** View match, claim, approval, rejection, and return notifications; mark them read individually or all at once.
- **Accounts and dashboard:** Register, sign in, browse your reports and claims, and manage items from a role-aware dashboard.
- **Photo storage:** Upload photos to ImageKit through an authenticated API endpoint.

## User workflow

1. Register or sign in.
2. Browse existing reports or submit a LOST/FOUND report.
3. Review suggested matches; a FOUND report requires a verification question.
4. Submit a claim on an OPEN FOUND item and answer its verification question.
5. The finder or authorized ADMIN reviews claims. Approving a claim moves the item to `HANDOVER_READY`, creates a six-digit PIN for the approved claimant, and rejects other pending claims.
6. At pickup, the authorized manager verifies the PIN. A successful verification marks the item `RETURNED`.
7. If pickup does not happen, the manager can revoke the approval, expire that claim, and reopen the item.

## Matching rules

Candidates must be OPEN, have the opposite report type, and have the same category. The matching service scores candidates using:

| Signal | Score |
| --- | ---: |
| Same category | 35 |
| Same campus zone | 25 |
| Adjacent campus zone | 15 |
| Other campus zone | 5 |
| Event-time proximity | Up to 20 |
| Shared item-description tokens | Up to 20 |

Matches below **60 points** are excluded. Results are ordered by score, then event time, and limited to five by default. Keyword overlap is calculated from tokens in title, color, brand, and description. The campus zone adjacency map and weights are defined in `server/src/config/constants.js` and `server/src/services/matcher.service.js`.

## Item and claim states

### Item states

| State | Meaning |
| --- | --- |
| `OPEN` | Available for claims and matching |
| `HANDOVER_READY` | A claim is approved and pickup is pending |
| `RETURNED` | Handover is complete |
| `EXPIRED` | Report is marked expired |

Normal transitions are `OPEN → HANDOVER_READY → RETURNED`. A handover approval can be revoked to transition `HANDOVER_READY → OPEN`. New item records receive an `expiresAt` date 30 days after creation.

### Claim states

| State | Meaning |
| --- | --- |
| `PENDING` | Awaiting review |
| `APPROVED` | Selected claim for handover |
| `REJECTED` | Not approved, or another claim was selected |
| `EXPIRED` | Approval was revoked after a handover timeout |

The API limits each claimant to three claim attempts per item and prevents duplicate pending claims.

## Roles and permissions

- **STUDENT:** Default role on registration. Can create reports and submit claims.
- **ADMIN:** Can manage Security Desk items and their claims.
- A non-admin finder can manage claims on their own FOUND item. Items marked as handed to Security can only be managed by an ADMIN.
- Public registration does not accept a role field. ADMIN accounts must be provisioned through a trusted administrative process.

## Technology

| Layer | Technologies |
| --- | --- |
| Client | React, Vite, React Router, Tailwind CSS, Axios |
| API | Node.js, Express |
| Persistence | MongoDB, Mongoose |
| Request validation | Zod |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Image uploads | Multer, ImageKit |
| Token revocation | Redis, ioredis |
| Server test runner | Vitest |

## Architecture

```mermaid
flowchart LR
  Browser[Browser] --> Client[React client]
  Client -->|HTTP API| Express[Express API]
  Express --> Routes[Routes]
  Routes --> Middleware[Authentication and validation]
  Middleware --> Controllers[Controllers]
  Controllers --> Services[Matching and claim services]
  Controllers --> Models[Mongoose models]
  Models --> MongoDB[(MongoDB)]
  Controllers -->|Image upload| ImageKit[ImageKit]
  Middleware -->|JWT blacklist| Redis[(Redis)]
```

In development, Vite listens on port `5173` and proxies `/api` requests to the Express API on port `5000`.

## Client routes

| Route | Access | Page |
| --- | --- | --- |
| `/` | Public | Home and primary actions |
| `/browse` | Public | Search and browse item reports |
| `/items/:id` | Public | Item details and potential matches |
| `/login` | Public | Sign in |
| `/register` | Public | Create a student account |
| `/report` | Signed in | Create a LOST or FOUND report |
| `/dashboard` | Signed in | View reports and claims; ADMINs also manage Security Desk items |

## Project structure

```text
client/
  src/
    api/                 Axios API client and error helpers
    assets/              Client images and static assets
    components/          Navbar, footer, and protected-route wrapper
    constants/           Client category, zone, and status display values
    context/             Authentication state and actions
    pages/               Home, browse, report, item detail, auth, dashboard
  index.html
  vite.config.js         Vite plugins and API development proxy
server/
  server.js              Environment loading and API startup
  src/
    app.js               Express application and route registration
    config/              MongoDB, Redis, ImageKit, and shared constants
    controllers/         HTTP request handlers
    middlewares/         Authentication, validation, uploads, error handling
    models/              User, item, claim, notification schemas
    routes/              API endpoint definitions
    scripts/             Server utility scripts
    services/            Matching, claims, and state-transition logic
    utils/               Application errors and text tokenization
```

## Prerequisites

- Node.js and npm
- MongoDB (local or hosted)
- Redis (local or hosted; local Redis is used by default if `REDIS_URL` is unset)
- ImageKit credentials for photo uploads

## Environment configuration

Create `server/.env` and provide the service credentials. Keep this file private and do not commit secrets.

```dotenv
MONGO_URI=
JWT_SECRET=
IMAGE_KIT=
IMAGE_KIT_PUBLIC=
IMAGE_KIT_URL=

# Optional when Redis is available at localhost:6379
REDIS_URL=redis://127.0.0.1:6379

# Optional
PORT=5000
JWT_EXPIRES_IN=7d
```

The JWT lifetime defaults to seven days. The API port defaults to `5000`. The client development setup uses Vite's proxy, so a separate client API URL is not required.

## Run locally

Install dependencies and start the API in a terminal:

```powershell
cd server
npm install
npm run dev
```

In a second terminal, start the client:

```powershell
cd client
npm install
npm run dev
```

Open the URL printed by Vite (default: `http://localhost:5173`). Check API availability at `http://localhost:5000/api/health`.

## Available scripts

### Client (`client/`)

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production client build |
| `npm run preview` | Preview a production build locally |
| `npm run lint` | Run ESLint |

### Server (`server/`)

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API with Nodemon |
| `npm test` | Run the Vitest test suite |

Vitest is configured, but this checkout currently has no server test files. `npm test` exits with “No test files found” until tests are added.

## API reference

All routes are prefixed with `/api`. Protected routes require a valid bearer JWT. Request validation is performed with Zod.

### Health

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | API health check |

### Authentication — `/auth`

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/register` | Public | Register a STUDENT account |
| `POST` | `/login` | Public | Authenticate and return a JWT |
| `GET` | `/me` | Protected | Return the current user |
| `POST` | `/logout` | Protected | Revoke the current JWT |

### Items — `/items`

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Browse and filter reports |
| `GET` | `/mine` | Protected | List the current user's reports |
| `POST` | `/preview-matches` | Protected | Preview matches for a draft report |
| `POST` | `/` | Protected | Create a report |
| `GET` | `/:id` | Public | Get an item report |
| `GET` | `/:id/matches` | Public | List matching reports |

Item list filters include `type`, `category`, `zone`, `status`, `search`, `page`, and `limit`. The maximum page size is 50.

### Claims — `/claims`

All claim routes are protected.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/mine` | List the current user's claims |
| `POST` | `/item/:itemId` | Submit a claim |
| `GET` | `/item/:itemId` | List claims for an item (authorized manager only) |
| `POST` | `/item/:itemId/verify-pin` | Verify a handover PIN |
| `PATCH` | `/item/:itemId/revoke` | Revoke approval and reopen the item |
| `PATCH` | `/:id/approve` | Approve a pending claim |
| `PATCH` | `/:id/reject` | Reject a pending claim |

### Notifications — `/notifications`

All notification routes are protected.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | List recent notifications and unread count |
| `PATCH` | `/read-all` | Mark all notifications as read |
| `PATCH` | `/:id/read` | Mark one notification as read |

### Uploads — `/uploads`

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/image` | Protected | Upload an image using multipart form data |

Uploads are limited to 5 MB and stored in ImageKit.

## Data model

- **User:** Name, email, phone, password hash, and role. Password hashes and phone numbers are excluded from normal query results by default.
- **Item:** Type, status, category, zone, description fields, normalized search tokens, event time, reporter, optional image, security-desk flag, verification question, approval reference, handover PIN, and expiry date.
- **Claim:** Item, claimant, answer, optional linked LOST report, and claim state.
- **Notification:** Recipient, type, related item, optional matched item and score, message, and read state.

## Security notes

- Passwords are hashed with bcryptjs before storage.
- Protected API routes verify JWTs; logout places tokens on a Redis blacklist until they expire.
- Claim access is checked against the item owner or ADMIN role, with additional restrictions for Security Desk items.
- Sensitive handover PINs are excluded from normal item queries and are cleared after successful verification or approval revocation.
- API inputs are schema-validated, and image uploads are size-limited.
- Never commit `.env` files, API keys, JWT secrets, or hosted-service credentials.

## Development notes

- The registration endpoint always creates a `STUDENT`; there is no public ADMIN registration endpoint.
- There is no seed command or guaranteed demo dataset in this checkout. Demo-login buttons require the corresponding user accounts to already exist in MongoDB.
- Server tests use Vitest. Add test files within the server project using the configured Vitest naming conventions.
