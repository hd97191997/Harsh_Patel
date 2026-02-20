import { Response } from 'express';
import { AppError } from './customErrors';

/**
 * Unified API response interface
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
    stack?: string;
  };
  timestamp: string;
}

/**
 * Send success response with data
 */
export const sendSuccess = <T>(
  res: Response,
  data: T,
  message?: string,
  statusCode: number = 200
): void => {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString(),
  };
  res.status(statusCode).json(response);
};

/**
 * Send created response (201) with data
 */
export const sendCreated = <T>(
  res: Response,
  data: T,
  message?: string
): void => {
  sendSuccess(res, data, message, 201);
};

/**
 * Send no content response (204)
 */
export const sendNoContent = (res: Response): void => {
  res.status(204).send();
};

/**
 * Send error response
 */
export const sendError = (
  res: Response,
  error: AppError | Error,
  includeStack: boolean = false
): void => {
  // Check if it's an operational error
  const isAppError = error instanceof AppError;
  
  const statusCode = isAppError ? error.statusCode : 500;
  const errorCode = isAppError ? error.errorCode : 'INTERNAL_ERROR';
  const details = isAppError ? error.details : undefined;

  const response: ApiResponse = {
    success: false,
    error: {
      code: errorCode,
      message: error.message,
      details,
      ...(includeStack && { stack: error.stack }),
    },
    timestamp: new Date().toISOString(),
  };

  res.status(statusCode).json(response);
};
