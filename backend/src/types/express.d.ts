/**
 * Extend Express Request interface to include user property and logging properties
 * This enables TypeScript support for req.user and req._startTime throughout the application
 */
declare global {
  namespace Express {
    interface Request {
      user?: {
        username: string;
      };
      _startTime?: number;
    }
  }
}

export {};
