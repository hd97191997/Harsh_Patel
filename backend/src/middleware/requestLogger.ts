import morgan from 'morgan';
import { Request, Response } from 'express';

/**
 * Custom Morgan token for execution time
 * Calculates the time between request start and response finish
 */
morgan.token('execution-time', (req: Request, res: Response) => {
  const startTime = req['_startTime'];
  if (!startTime) return '0';
  
  const endTime = Date.now();
  const executionTime = endTime - startTime;
  return `${executionTime}ms`;
});

/**
 * Middleware to capture request start time
 */
export const captureStartTime = (req: Request, res: Response, next: Function): void => {
  req['_startTime'] = Date.now();
  next();
};

/**
 * Morgan logger with custom format
 * Format: [METHOD] /endpoint - Execution time: Xms
 */
export const requestLogger = morgan((tokens, req: Request, res: Response) => {
  return [
    `[${tokens.method(req, res)}]`,
    tokens.url(req, res),
    '-',
    'Execution time:',
    tokens['execution-time'](req, res)
  ].join(' ');
});
