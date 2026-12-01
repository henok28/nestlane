# nestlane

## API Infrastructure & Error Handling

### Environment Configuration

Environment variables are validated on startup via Zod (`src/config/env.ts`). The server fails fast with a non-zero exit code if required configuration is missing or malformed:

- `NODE_ENV`: `development` | `test` | `production` (default: `development`)
- `PORT`: `1`–`65535` (default: `3000`)
- `DATABASE_URL`: Valid `postgres://` or `postgresql://` connection string

### Standardized Response Contracts

All endpoints return a uniform JSON envelope for predictable web and mobile client parsing:

- **Success (`2xx`)**: `{ "success": true, "data": { ... } }`
- **Error (`4xx` / `5xx`)**: `{ "success": false, "error": { "code": "...", "message": "...", "details": [...] } }`

### Error Normalization Pipeline

`globalErrorHandler` (`src/middleware/errorHandler.ts`) translates library errors into operational `AppError` responses:

- `ZodError` ➔ `400 VALIDATION_ERROR` (with field-level `details`)
- Malformed JSON `SyntaxError` ➔ `400 INVALID_JSON`
- Prisma `P2002` (unique constraint) ➔ `409 DUPLICATE_RESOURCE`
- Prisma `P2025` (record not found) ➔ `404 NOT_FOUND`
- Prisma `P2003` (foreign key violation) ➔ `400 FOREIGN_KEY_VIOLATION`
- Unmatched routes ➔ `404 ROUTE_NOT_FOUND`
- Unexpected runtime errors in `production` are logged internally and sanitized to `500 Internal server error` without leaking stack traces.
