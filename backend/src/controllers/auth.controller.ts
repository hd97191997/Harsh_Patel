import { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { validateStaticUser, AuthResponse } from '../models/user.model';
import { UnauthorizedError } from '../utils/customErrors';
import { ERROR_CODES } from '../constants/errorCodes';
import { sendSuccess } from '../utils/response';

/**
 * Login controller
 * Authenticates user with static credentials and returns JWT token
 */
export const login = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const { username, password } = req.body;

    // Validate credentials
    const isValid = validateStaticUser(username, password);

    if (!isValid) {
      throw new UnauthorizedError(
        'Invalid username or password',
        ERROR_CODES.INVALID_CREDENTIALS
      );
    }

    // Generate JWT token
    const jwtSecret = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
    const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '24h';

    const payload = { username };
    const token = jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn } as SignOptions);

    const response: AuthResponse = {
      token,
      username,
    };

    sendSuccess(res, response, 'Login successful');
  } catch (error) {
    next(error);
  }
};
