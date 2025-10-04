// Common Constants
export const APP_CONSTANTS = {
  // API Response Messages
  MESSAGES: {
    SUCCESS: "Operation completed successfully",
    CREATED: "Resource created successfully",
    UPDATED: "Resource updated successfully",
    DELETED: "Resource deleted successfully",
    NOT_FOUND: "Resource not found",
    UNAUTHORIZED: "Unauthorized access",
    FORBIDDEN: "Access forbidden",
    VALIDATION_ERROR: "Validation failed",
    INTERNAL_ERROR: "Internal server error",
    DUPLICATE_EMAIL: "Email already exists",
    INVALID_CREDENTIALS: "Invalid email or password",
    PASSWORD_RESET_SENT: "Password reset link sent to your email",
    PASSWORD_RESET_SUCCESS: "Password reset successfully",
    INVALID_RESET_TOKEN: "Invalid or expired reset token",
  },

  // Pagination
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100,
  },

  // Validation
  VALIDATION: {
    EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PASSWORD_MIN_LENGTH: 8,
    NAME_MIN_LENGTH: 2,
    NAME_MAX_LENGTH: 50,
  },

  // User Roles
  USER_ROLES: {
    OWNER: "owner",
    MANAGER: "manager",
    CASHIER: "cashier",
    CUSTOMER: "customer",
  },

  // Token Expiry
  TOKEN_EXPIRY: {
    ACCESS_TOKEN: "1d",
    RESET_TOKEN: "1h",
  },
} as const;
