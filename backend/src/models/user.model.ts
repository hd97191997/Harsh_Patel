/**
 * User interface (for future expansion)
 */
export interface User {
  username: string;
  password: string;
}

/**
 * Login DTO
 */
export interface LoginDto {
  username: string;
  password: string;
}

/**
 * Auth response interface
 */
export interface AuthResponse {
  token: string;
  username: string;
}

/**
 * Validate static user credentials against environment variables
 * This is a minimal authentication approach for demonstration
 * In production, use proper password hashing and database storage
 */
export const validateStaticUser = (username: string, password: string): boolean => {
  const staticUsername = process.env.STATIC_USERNAME || 'admin';
  const staticPassword = process.env.STATIC_PASSWORD || 'Admin@123';

  return username === staticUsername && password === staticPassword;
};
