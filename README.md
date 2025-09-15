# Users & Sessions API (Node.js + Express + TypeScript)

Minimal, intentionally focused REST API for user and session management (signup, login, refresh token rotation, logout, global logout). Emphasis on clean, decoupled, testable code. In-memory storage only (no database) to keep concepts transparent.

## Stack
- Node.js + TypeScript (ESM)
- Express
- Zod (validation & DTOs)
- Argon2 (password hashing)
- JSON Web Tokens (access + refresh)
- express-rate-limit
- Helmet (security headers) & Morgan (request logging)

## Architecture
Layers and responsibilities:

- `domain`: entities and repositories (in-memory) encapsulating persistence logic
- `services`: business logic (UserService, AuthService)
- `controllers`: HTTP orchestration (input -> service -> output)
- `dtos`: request/response contracts + validation (Zod schemas)
- `middlewares`: cross-cutting concerns (auth, validation, rate limiting, error handling)
- `utils`: pure helpers (hashing, token helpers)
- `routes`: composition and mounting under `/api`
- `types`: Express type augmentation (`request.user`, `request.validated`)

Request flow:
1. Enters Express
2. Global middlewares (helmet, JSON body, logger, rate limiting)
3. Routed (`/api/auth` or `/api/users`)
4. Validation via `validate` middleware (Zod)
5. Controller invokes services
6. Services use repositories + utils
7. JSON response
8. Errors handled centrally by `errorHandler`

## Endpoints
Base path: `/api`

### Auth
| Method | Path | Description | Auth | Body | Response |
| ------ | ---- | ----------- | ---- | ---- | -------- |
| POST | `/auth/signup` | Create user | - | `{ email, password }` | `{ user }` |
| POST | `/auth/login` | Authenticate + issue tokens | - | `{ email, password }` | `{ user, tokens }` |
| POST | `/auth/refresh` | Rotate refresh token | Bearer (access) | `{ refreshToken }` | `{ tokens }` |
| POST | `/auth/logout` | Revoke single refresh token | - | `{ refreshToken }` | 204 |
| POST | `/auth/logout-all` | Revoke all user refresh tokens | Bearer (access) | - | 204 |

### Users
| Method | Path | Description | Auth | Response |
| ------ | ---- | ----------- | ---- | -------- |
| GET | `/users/me` | Current authenticated user | Bearer (access) | `{ user }` |

## Token Model
- Access Token: short-lived (default `15m`) – minimal payload `{ sub: user.id }`
- Refresh Token: longer-lived (default `7d`) – payload `{ sub: user.id, jti }`

All TTLs/secrets configurable via `.env` (see `.env.example`).

## Refresh Rotation
1. Client sends `refreshToken` + valid access token to `/auth/refresh`
2. Stored refresh token is validated (exists, not expired, not revoked)
3. Old refresh token is revoked
4. New access + refresh pair is issued

## Logout Semantics
- `/auth/logout`: revoke a single refresh token
- `/auth/logout-all`: revoke all refresh tokens for the user

## Folder Structure
```
src/
  app.ts
  server.ts
  domain/
    entities/
    repositories/
  services/
  controllers/
  routes/
  middlewares/
    auth/
    validation/
  dtos/
  utils/
  types/
```

## Business Rules
- Email must be unique (409 Conflict if already registered)
- Password minimum length 8 (enforced by Zod)
- Argon2 hashing (default parameters)
- Tokens stored in memory (revocation only lasts while process is alive)
- Refresh token is single-use: rotation revokes the previous one

## Validation
`validate(schema)` middleware:
- POST / PUT / PATCH: validates `req.body`
- Others: validates `req.query`
- On failure: HTTP 422 with flattened Zod error
- Validated data attached to `req.validated`

## Authentication
`requireAuth` middleware:
- Reads `Authorization: Bearer <token>`
- Verifies signature and expiration of access token
- Loads user (UserService) attaches to `req.user`
- Fails with 401 (`Unauthorized` or `InvalidToken`)

## Error Responses
`errorHandler` normalizes output:
```
{ "error": "Message" }
```
Status codes used: 400, 401, 404, 409, 422, 500 (context-dependent).

## Rate Limiting
Global limiter (`rateLimiter` / express-rate-limit):
- Window: `RATE_LIMIT_WINDOW_MS` (default 60000 ms)
- Max requests: `RATE_LIMIT_MAX` (default 60)

## Express Typings
`src/types/express.d.ts` augments:
- `Request.user`
- `Request.validated`

## Running
### 1. Install dependencies
```
npm install
```

### 2. Environment variables
Create `.env` from `.env.example`.

### 3. Development
```
npm run dev
```
Server: http://localhost:3000

### 4. Build
```
npm run build
```
Output in `dist/`.

### 5. Production
```
NODE_ENV=production node dist/server.js
```

## Manual Test (curl)
```
# Signup
curl -X POST http://localhost:3000/api/auth/signup -H "Content-Type: application/json" -d '{"email":"a@a.com","password":"password123"}'

# Login
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"email":"a@a.com","password":"password123"}'
# (store accessToken and refreshToken)

# Me
curl http://localhost:3000/api/users/me -H "Authorization: Bearer <accessToken>"

# Refresh
curl -X POST http://localhost:3000/api/auth/refresh -H "Authorization: Bearer <accessToken>" -H "Content-Type: application/json" -d '{"refreshToken":"<refreshToken>"}'

# Logout
curl -X POST http://localhost:3000/api/auth/logout -H "Content-Type: application/json" -d '{"refreshToken":"<refreshToken>"}' -v

# Logout All
curl -X POST http://localhost:3000/api/auth/logout-all -H "Authorization: Bearer <accessToken>"
```

## Design Decisions
- In-memory repositories: simplicity & persistence abstraction
- Services decoupled from Express for easier testing and future adapters
- Thin controllers: orchestration only
- No decorators / extra abstraction layers to keep clarity
- Explicit DTO validation (Zod) prevents leaking internal models
- No unnecessary comments: rely on naming

## Limitations
- No real persistence (data lost on restart)
- No access token blacklist (depends on short TTL for practical revocation)
- No automated tests (easy to add with Vitest / Jest)
- Refresh token sent in body (no httpOnly cookie variant)

## Future Extensions (Ideas)
- Real persistence (PostgreSQL + Prisma)
- Automated tests (unit + e2e)
- Pagination / admin features
- Audit logging & metrics
- Observability (pino + OpenTelemetry)
- Refresh token reuse detection

## Security Notes
- Argon2 strong password hashing
- Secrets isolated in environment variables
- Helmet for security headers
- Rate limiting per window

## License
Free to use for study and experimentation.
