/**
 * Centralized error codes for the application
 * Use these constants throughout the app to maintain consistency
 */
export const ERROR_CODES = {
  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_TASK_ID: 'INVALID_TASK_ID',
  
  // Not found errors
  NOT_FOUND: 'NOT_FOUND',
  TASK_NOT_FOUND: 'TASK_NOT_FOUND',
  
  // Authentication & Authorization errors
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  TOKEN_MISSING: 'TOKEN_MISSING',
  COMPLETED_TASK_EDIT_FORBIDDEN: 'COMPLETED_TASK_EDIT_FORBIDDEN',
  
  // Server errors
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

// Export type for TypeScript type safety
export type ErrorCode = typeof ERROR_CODES[keyof typeof ERROR_CODES];
