# Kavindara Project API Documentation

## Overview

This is a comprehensive NestJS backend application with TypeScript, following enterprise-level best practices including:

- 🔐 JWT Authentication & Authorization
- 📝 Input Validation with DTOs
- 🛡️ Global Exception Handling
- 📊 Standardized API Responses
- 🗄️ TypeORM Database Integration
- 📖 Comprehensive Logging
- 🔄 Pagination Support

## Base URL

```
http://localhost:3111/api/v1
```

## Authentication Endpoints

### POST /auth/login

Login with email and password.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "MyPassword123!"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid-here",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "customer"
    }
  },
  "errorCount": 0
}
```

### POST /auth/signup

Register a new user account.

**Request Body:**

```json
{
  "email": "newuser@example.com",
  "password": "MyPassword123!",
  "firstName": "Jane",
  "lastName": "Smith"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Resource created successfully",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid-here",
      "email": "newuser@example.com",
      "firstName": "Jane",
      "lastName": "Smith",
      "role": "customer"
    }
  },
  "errorCount": 0
}
```

### POST /auth/forgot-password

Request password reset.

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Password reset link sent to your email",
  "errorCount": 0
}
```

### POST /auth/reset-password

Reset password using token.

**Request Body:**

```json
{
  "token": "reset-token-here",
  "newPassword": "NewPassword123!"
}
```

### GET /auth/profile

Get current user profile (requires authentication).

**Headers:**

```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response:**

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "id": "uuid-here",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "customer"
  },
  "errorCount": 0
}
```

### PUT /auth/profile

Update user profile (requires authentication).

**Headers:**

```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**

```json
{
  "firstName": "Updated Name",
  "lastName": "Updated Last Name"
}
```

## User Management Endpoints (Admin)

### GET /users

Get all users with pagination and filtering.

**Query Parameters:**

- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `role` (optional): Filter by role (owner, manager, cashier, customer)
- `isActive` (optional): Filter by active status (true/false)
- `search` (optional): Search in user data

**Example:**

```
GET /users?page=1&limit=20&role=customer&isActive=true
```

**Response:**

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "items": [
      {
        "id": "uuid-here",
        "email": "user@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "role": "customer",
        "isActive": true,
        "lastLoginAt": "2025-08-11T12:00:00Z",
        "createdAt": "2025-08-01T10:00:00Z",
        "updatedAt": "2025-08-11T12:00:00Z",
        "fullName": "John Doe"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8,
      "hasNext": true,
      "hasPrev": false
    }
  },
  "errorCount": 0
}
```

### GET /users/:id

Get user by ID.

**Response:**

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "id": "uuid-here",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "customer",
    "isActive": true,
    "lastLoginAt": "2025-08-11T12:00:00Z",
    "createdAt": "2025-08-01T10:00:00Z",
    "updatedAt": "2025-08-11T12:00:00Z",
    "fullName": "John Doe"
  },
  "errorCount": 0
}
```

### POST /users

Create new user (admin only).

**Request Body:**

```json
{
  "email": "newuser@example.com",
  "password": "TempPassword123!",
  "firstName": "New",
  "lastName": "User",
  "role": "cashier",
  "isActive": true
}
```

### PUT /users/:id

Update user information.

**Request Body:**

```json
{
  "firstName": "Updated Name",
  "lastName": "Updated Last Name",
  "role": "manager",
  "isActive": true
}
```

### PUT /users/:id/deactivate

Deactivate user account.

### PUT /users/:id/activate

Activate user account.

### GET /users/stats/overview

Get user statistics.

**Response:**

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "totalUsers": 150,
    "activeUsers": 142,
    "inactiveUsers": 8,
    "usersByRole": {
      "owner": 1,
      "manager": 5,
      "cashier": 12,
      "customer": 132
    },
    "registrationRate": {
      "thisMonth": 23,
      "lastMonth": 18
    }
  },
  "errorCount": 0
}
```

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "data": null,
  "errorCount": 1,
  "errors": ["Detailed error message"]
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict (duplicate data)
- `500` - Internal Server Error

### Validation Error Example

```json
{
  "success": false,
  "message": "Validation failed",
  "data": null,
  "errorCount": 2,
  "errors": [
    "email must be a valid email",
    "password must be at least 8 characters long"
  ]
}
```

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

## Rate Limiting

- Authentication endpoints: 5 requests per minute per IP
- Other endpoints: 100 requests per minute per user

## Database Schema

### Users Table

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(50),
  last_name VARCHAR(50),
  user_role ENUM('owner', 'manager', 'cashier', 'customer') DEFAULT 'customer',
  reset_password_token VARCHAR(255),
  reset_password_expires TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  last_login_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX IDX_USER_EMAIL (email),
  INDEX IDX_USER_EMAIL_UNIQUE (email)
);
```

## Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=kavindara_db

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=1d

# Application Configuration
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## Code Structure

```
src/
├── auth/                    # Authentication module
│   ├── dto/                # DTOs for auth endpoints
│   ├── guards/             # JWT and Local auth guards
│   ├── strategies/         # Passport strategies
│   ├── auth.controller.ts  # Auth endpoints
│   ├── auth.service.ts     # Auth business logic
│   └── auth.module.ts      # Auth module configuration
├── users/                  # User management module
│   ├── dto/               # DTOs for user endpoints
│   ├── users.controller.ts # User CRUD endpoints
│   ├── users.service.ts    # User business logic
│   └── users.module.ts     # User module configuration
├── entities/              # TypeORM entities
│   └── user.entity.ts     # User database entity
├── common/                # Shared utilities
│   ├── filters/           # Exception filters
│   ├── api-response.dto.ts # Response DTOs
│   ├── constants.ts       # Application constants
│   └── req-jwt-user.dto.ts # JWT user DTO
├── app.module.ts          # Main application module
├── main.ts               # Application bootstrap
└── settings.ts           # Configuration settings
```

## Best Practices Implemented

1. **Validation**: All inputs validated using class-validator
2. **Error Handling**: Global exception filter for consistent error responses
3. **Security**: JWT authentication, password hashing, input sanitization
4. **Logging**: Comprehensive logging throughout the application
5. **Type Safety**: Full TypeScript support with strict mode
6. **Database**: TypeORM with proper entities and relationships
7. **Response Format**: Standardized API response structure
8. **Pagination**: Built-in pagination for list endpoints
9. **Documentation**: Comprehensive code comments and documentation
10. **Separation of Concerns**: Clear separation between controllers, services, and DTOs
