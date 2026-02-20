import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../utils/customErrors';
import { ERROR_CODES } from '../constants/errorCodes';

/**
 * JWT payload interface
 */
interface JwtPayload {
  username: string;
  iat?: number;
  exp?: number;
}

/**
 * Middleware to authenticate JWT token
 * Extracts token from Authorization header and verifies it
 */
export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : null;

    if (!token) {
      throw new UnauthorizedError(
        'Access token is required',
        ERROR_CODES.TOKEN_MISSING
      );
    }

    // Verify token
    const jwtSecret = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
    const decoded = jwt.verify(token, jwtSecret) as JwtPayload;

    // Attach user info to request
    req.user = {
      username: decoded.username,
    };

    next();
  } catch (error) {
    // Let error handler middleware handle JWT errors
    next(error);
  }
};
