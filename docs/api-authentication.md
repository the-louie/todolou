# ToDoLo Authentication API Documentation

## Overview

The ToDoLo Authentication API provides secure user registration, login, logout, and session management. It uses JWT (JSON Web Tokens) for stateless authentication and bcrypt for secure password hashing.

### Base URL

```
/auth
```

### Authentication

Most endpoints require authentication via JWT tokens, which can be provided in two ways:

1. **HTTP-only Cookie**: `authToken` (preferred for web applications)
2. **Authorization Header**: `Bearer <token>` (for API clients)

### Rate Limiting

Authentication endpoints are rate-limited to prevent abuse:

- **Registration**: 5 attempts per 15 minutes per IP
- **Login**: 10 attempts per 15 minutes per IP

Rate limit headers are included in responses:

- `X-RateLimit-Limit`: Maximum attempts allowed
- `X-RateLimit-Remaining`: Attempts remaining in current window
- `X-RateLimit-Reset`: Unix timestamp when limit resets

---

## Endpoints

### POST /auth/register

Register a new user account.

#### Request

**Content-Type**: `application/json`

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "first_name": "John",
  "last_name": "Doe"
}
```

**Field Requirements**:

- `email` (string, required): Valid email address, must be unique
- `password` (string, required): Minimum 8 characters
- `first_name` (string, optional): Maximum 100 characters
- `last_name` (string, optional): Maximum 100 characters

#### Response

**Status**: `201 Created`

**Sets Cookie**: `authToken` (HTTP-only, secure in production)

```json
{
  "message": "User registered successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "created_at": "2025-11-23T10:30:00.000Z",
    "updated_at": "2025-11-23T10:30:00.000Z"
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

#### Error Responses

**400 Bad Request** - Validation Error:

```json
{
  "error": "ValidationError",
  "message": "Input validation failed",
  "timestamp": "2025-11-23T10:30:00.000Z",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters long"
    }
  ]
}
```

**409 Conflict** - Email Already Exists:

```json
{
  "error": "Conflict",
  "message": "Email already exists",
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

**429 Too Many Requests** - Rate Limited:

```json
{
  "error": "RateLimitExceeded",
  "message": "Too many requests. Try again in 900 seconds.",
  "timestamp": "2025-11-23T10:30:00.000Z",
  "retryAfter": 900
}
```

---

### POST /auth/login

Authenticate an existing user.

#### Request

**Content-Type**: `application/json`

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Field Requirements**:

- `email` (string, required): Valid email address
- `password` (string, required): User's password

#### Response

**Status**: `200 OK`

**Sets Cookie**: `authToken` (HTTP-only, secure in production)

```json
{
  "message": "Login successful",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "created_at": "2025-11-23T10:30:00.000Z",
    "updated_at": "2025-11-23T10:30:00.000Z"
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

#### Error Responses

**400 Bad Request** - Validation Error:

```json
{
  "error": "ValidationError",
  "message": "Input validation failed",
  "timestamp": "2025-11-23T10:30:00.000Z",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

**401 Unauthorized** - Invalid Credentials:

```json
{
  "error": "Unauthorized",
  "message": "Invalid email or password",
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

**429 Too Many Requests** - Rate Limited:

```json
{
  "error": "RateLimitExceeded",
  "message": "Too many requests. Try again in 900 seconds.",
  "timestamp": "2025-11-23T10:30:00.000Z",
  "retryAfter": 900
}
```

---

### POST /auth/logout

Invalidate the current user session.

#### Request

**Authentication**: Optional (can logout even with invalid/expired tokens)

**Content-Type**: `application/json`

```json
{}
```

#### Response

**Status**: `200 OK`

**Clears Cookie**: `authToken`

```json
{
  "message": "Logout successful",
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

---

### GET /auth/me

Get information about the currently authenticated user.

#### Request

**Authentication**: Required

**Headers**:

```
Authorization: Bearer <token>
```

OR
**Cookies**: `authToken=<token>`

#### Response

**Status**: `200 OK`

```json
{
  "message": "Current user retrieved successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "created_at": "2025-11-23T10:30:00.000Z",
    "updated_at": "2025-11-23T10:30:00.000Z"
  },
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

#### Error Responses

**401 Unauthorized** - No Token or Invalid Token:

```json
{
  "error": "Unauthorized",
  "message": "No authentication token provided",
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

**404 Not Found** - User Not Found:

```json
{
  "error": "NotFound",
  "message": "User not found",
  "timestamp": "2025-11-23T10:30:00.000Z"
}
```

---

## Cookie Configuration

### authToken Cookie

**Attributes**:

- **Name**: `authToken`
- **Value**: JWT token string
- **HttpOnly**: `true` (prevents XSS access)
- **Secure**: `true` in production, `false` in development
- **SameSite**: `strict` (prevents CSRF)
- **Path**: `/`
- **Max-Age**: `86400` seconds (24 hours)

**Example**:

```
authToken=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...; HttpOnly; Secure; SameSite=strict; Path=/; MaxAge=86400
```

---

## JWT Token Structure

### Payload

```json
{
  "sub": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "iss": "todolou-backend",
  "iat": 1732353000,
  "exp": 1732439400
}
```

**Fields**:

- `sub` (string): User ID (UUID)
- `email` (string): User email
- `iss` (string): Issuer (`todolou-backend`)
- `iat` (number): Issued at timestamp
- `exp` (number): Expiration timestamp

### Security Features

- **Algorithm**: HS256 (HMAC SHA-256)
- **Expiration**: 24 hours
- **Secret**: Environment variable `JWT_SECRET` (minimum 32 characters)
- **No sensitive data**: Only user ID and email included

---

## Password Requirements

### Current Requirements

- Minimum 8 characters
- No complexity requirements (for MVP)

### Future Requirements (Configured)

The system supports configurable password complexity:

```typescript
{
  minLength: 8,
  requireUppercase: false,    // For MVP
  requireLowercase: false,    // For MVP
  requireNumbers: false,      // For MVP
  requireSpecialChars: false, // For MVP
}
```

### Validation Rules

Passwords are validated against common weak patterns:

- Common passwords ("password", "12345678", etc.)
- Excessive repeated characters ("11111111")
- Sequential characters ("12345678", "abcdef")

---

## Error Response Format

All error responses follow a consistent format:

```json
{
  "error": "ErrorType",
  "message": "Human-readable error message",
  "timestamp": "ISO 8601 timestamp",
  "details": {} // Optional, only in development
}
```

### Error Types

- `ValidationError`: Input validation failed
- `Unauthorized`: Authentication required or invalid credentials
- `Forbidden`: Insufficient permissions
- `NotFound`: Resource not found
- `Conflict`: Resource conflict (e.g., duplicate email)
- `RateLimitExceeded`: Too many requests
- `InternalServerError`: Server error

---

## Rate Limiting Details

### Implementation

- **Storage**: In-memory (suitable for single-server deployment)
- **Key**: IP address + endpoint path
- **Reset**: Sliding window (15 minutes)

### Headers

Every response includes rate limit headers:

```
X-RateLimit-Limit: 5
X-RateLimit-Remaining: 4
X-RateLimit-Reset: 1732354800
```

### Rate Limit Response

When limit exceeded:

**Status**: `429 Too Many Requests`

**Headers**:

```
Retry-After: 900
```

```json
{
  "error": "RateLimitExceeded",
  "message": "Too many requests. Try again in 900 seconds.",
  "timestamp": "2025-11-23T10:30:00.000Z",
  "retryAfter": 900
}
```

---

## Environment Variables

### Required

- `JWT_SECRET`: JWT signing secret (minimum 32 characters)

### Optional

- `JWT_EXPIRES_IN`: Token expiration time (default: "24h")
- `NODE_ENV`: Environment mode (affects cookie security)

---

## Security Considerations

### Password Security

- Passwords hashed with bcrypt (cost factor 10)
- No plain text password storage or logging
- Salt automatically generated per password

### Token Security

- HTTP-only cookies prevent XSS theft
- Secure flag in production (HTTPS only)
- SameSite protection against CSRF
- Short expiration (24 hours)

### Rate Limiting

- Prevents brute force attacks
- Different limits for registration vs login
- IP-based tracking

### Input Validation

- Email format validation
- SQL injection prevention via parameterized queries
- XSS prevention in input sanitization

---

## Testing

### Health Check

**GET** `/auth/health`

```json
{
  "status": "healthy",
  "service": "auth",
  "timestamp": "2025-11-23T10:30:00.000Z",
  "endpoints": ["POST /auth/register", "POST /auth/login", "POST /auth/logout", "GET /auth/me"]
}
```

---

## Future Features

### Planned Enhancements

- **Multi-Factor Authentication (MFA)**: TOTP support
- **Password Reset**: Email-based password recovery
- **Session Refresh**: Token renewal without re-authentication
- **Device Tracking**: Login history and device management
- **Advanced Rate Limiting**: Redis-based distributed limiting

### Backward Compatibility

All future changes will maintain backward compatibility with existing API contracts.

---

**Last Updated**: November 23, 2025
**API Version**: 1.0.0
**Authentication System**: JWT + HTTP-Only Cookies
