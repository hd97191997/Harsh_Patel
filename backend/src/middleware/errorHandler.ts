import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError, UnauthorizedError } from '../utils/customErrors';
import { sendError } from '../utils/response';
import { ERROR_CODES } from '../constants/errorCodes';

/**
 * Centralized error handling middleware
 * Handles all types of errors and sends unified error responses
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Check if response already sent
  if (res.headersSent) {
    return next(err);
  }

  // Determine if we should include stack traces (only in development)
  const isDevelopment = process.env.NODE_ENV === 'development';

  // Handle Joi validation errors
  if (err.name === 'ValidationError' && 'isJoi' in err) {
    const joiError = err as any;
    const details = joiError.details?.map((detail: any) => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));

    const validationError = new ValidationError(
      'Validation failed',
      details
    );

    console.error(`[Validation Error] ${validationError.message}`, details);
    return sendError(res, validationError, isDevelopment);
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    const jwtError = new UnauthorizedError(
      'Invalid token',
      ERROR_CODES.TOKEN_INVALID
    );
    console.error(`[JWT Error] ${err.message}`);
    return sendError(res, jwtError, isDevelopment);
  }

  if (err.name === 'TokenExpiredError') {
    const expiredError = new UnauthorizedError(
      'Token has expired',
      ERROR_CODES.TOKEN_EXPIRED
    );
    console.error(`[JWT Error] Token expired`);
    return sendError(res, expiredError, isDevelopment);
  }

  // Handle operational AppError instances
  if (err instanceof AppError) {
    console.error(
      `[${err.isOperational ? 'Operational' : 'Programming'} Error] ${err.errorCode}: ${err.message}`
    );
    return sendError(res, err, isDevelopment);
  }

  // Handle unexpected errors
  console.error('[Unexpected Error]', {
    message: err.message,
    stack: err.stack,
    name: err.name,
  });

  // Send generic error response for unexpected errors
  const genericError = new AppError(
    isDevelopment ? err.message : 'An unexpected error occurred',
    500,
    ERROR_CODES.INTERNAL_ERROR,
    false
  );

  sendError(res, genericError, isDevelopment);
};

