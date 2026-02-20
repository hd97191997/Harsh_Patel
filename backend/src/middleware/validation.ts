import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from '../utils/customErrors';

/**
 * Get validation constraints from environment variables
 */
const getValidationConfig = () => ({
  titleMinLength: parseInt(process.env.TASK_TITLE_MIN_LENGTH || '1'),
  titleMaxLength: parseInt(process.env.TASK_TITLE_MAX_LENGTH || '200'),
  descriptionMaxLength: parseInt(process.env.TASK_DESCRIPTION_MAX_LENGTH || '1000'),
  highPriorityMaxDays: parseInt(process.env.HIGH_PRIORITY_DUE_DATE_MAX_DAYS || '7'),
});

/**
 * Custom Joi validator for high-priority due date rules
 */
const validateHighPriorityDueDate = (value: any, helpers: any) => {
  const { priority, dueDate } = helpers.state.ancestors[0];
  const maxDays = getValidationConfig().highPriorityMaxDays;
  
  // If priority is high, dueDate must be provided
  if (priority === 'high') {
    if (!dueDate) {
      return helpers.error('custom.highPriorityNoDueDate');
    }
    
    // Due date must be within max days from now
    const now = new Date();
    const due = new Date(dueDate);
    const diffInDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays < 0) {
      return helpers.error('custom.dueDatePast');
    }
    
    if (diffInDays > maxDays) {
      return helpers.error('custom.highPriorityDueDateTooFar', { maxDays });
    }
  }
  
  return value;
};

/**
 * Joi schema for creating a task
 */
const createTaskSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(getValidationConfig().titleMinLength)
    .max(getValidationConfig().titleMaxLength)
    .pattern(/^[^<>]*$/)
    .required()
    .messages({
      'string.empty': 'Title is required',
      'string.min': `Title must be at least ${getValidationConfig().titleMinLength} character(s) long`,
      'string.max': `Title cannot exceed ${getValidationConfig().titleMaxLength} characters`,
      'string.pattern.base': 'Title cannot contain HTML tags',
      'any.required': 'Title is required',
    }),
  description: Joi.string()
    .trim()
    .max(getValidationConfig().descriptionMaxLength)
    .pattern(/^[^<>]*$/)
    .allow('')
    .optional()
    .messages({
      'string.max': `Description cannot exceed ${getValidationConfig().descriptionMaxLength} characters`,
      'string.pattern.base': 'Description cannot contain HTML tags',
    }),
  priority: Joi.string()
    .valid('low', 'medium', 'high')
    .optional()
    .custom(validateHighPriorityDueDate)
    .messages({
      'any.only': 'Priority must be one of: low, medium, high',
      'custom.highPriorityNoDueDate': 'High priority tasks must have a due date',
      'custom.highPriorityDueDateTooFar': `High priority tasks must have a due date within ${getValidationConfig().highPriorityMaxDays} days`,
      'custom.dueDatePast': 'Due date cannot be in the past',
    }),
  dueDate: Joi.date()
    .iso()
    .optional()
    .messages({
      'date.format': 'Due date must be a valid ISO date string',
    }),
  completed: Joi.boolean()
    .optional()
    .messages({
      'boolean.base': 'Completed must be a boolean value',
    }),
});

/**
 * Joi schema for updating a task (all fields optional)
 */
const updateTaskSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(getValidationConfig().titleMinLength)
    .max(getValidationConfig().titleMaxLength)
    .pattern(/^[^<>]*$/)
    .optional()
    .messages({
      'string.min': `Title must be at least ${getValidationConfig().titleMinLength} character(s) long`,
      'string.max': `Title cannot exceed ${getValidationConfig().titleMaxLength} characters`,
      'string.pattern.base': 'Title cannot contain HTML tags',
    }),
  description: Joi.string()
    .trim()
    .max(getValidationConfig().descriptionMaxLength)
    .pattern(/^[^<>]*$/)
    .allow('')
    .optional()
    .messages({
      'string.max': `Description cannot exceed ${getValidationConfig().descriptionMaxLength} characters`,
      'string.pattern.base': 'Description cannot contain HTML tags',
    }),
  priority: Joi.string()
    .valid('low', 'medium', 'high')
    .optional()
    .custom(validateHighPriorityDueDate)
    .messages({
      'any.only': 'Priority must be one of: low, medium, high',
      'custom.highPriorityNoDueDate': 'High priority tasks must have a due date',
      'custom.highPriorityDueDateTooFar': `High priority tasks must have a due date within ${getValidationConfig().highPriorityMaxDays} days`,
      'custom.dueDatePast': 'Due date cannot be in the past',
    }),
  dueDate: Joi.date()
    .iso()
    .allow(null)
    .optional()
    .messages({
      'date.format': 'Due date must be a valid ISO date string',
    }),
  completed: Joi.boolean()
    .optional()
    .messages({
      'boolean.base': 'Completed must be a boolean value',
    }),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update',
});

/**
 * Joi schema for task ID validation (UUID v4)
 */
const taskIdSchema = Joi.string()
  .uuid({ version: 'uuidv4' })
  .required()
  .messages({
    'string.guid': 'Task ID must be a valid UUID',
    'any.required': 'Task ID is required',
  });

/**
 * Joi schema for sort query parameters
 */
const sortQuerySchema = Joi.object({
  sortBy: Joi.string()
    .valid('priority', 'dueDate', 'createdAt', 'updatedAt', 'completed', 'title')
    .optional()
    .messages({
      'any.only': 'sortBy must be one of: priority, dueDate, createdAt, updatedAt, completed, title',
    }),
  order: Joi.string()
    .valid('asc', 'desc')
    .default('asc')
    .optional()
    .messages({
      'any.only': 'order must be either asc or desc',
    }),
});

/**
 * Joi schema for login
 */
const loginSchema = Joi.object({
  username: Joi.string()
    .required()
    .messages({
      'string.empty': 'Username is required',
      'any.required': 'Username is required',
    }),
  password: Joi.string()
    .required()
    .messages({
      'string.empty': 'Password is required',
      'any.required': 'Password is required',
    }),
});

/**
 * Middleware to validate task creation
 */
export const validateCreateTask = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { error } = createTaskSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    return next(error);
  }
  
  next();
};

/**
 * Middleware to validate task update
 */
export const validateUpdateTask = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { error } = updateTaskSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    return next(error);
  }
  
  next();
};

/**
 * Middleware to validate task ID in params
 */
export const validateTaskId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { error } = taskIdSchema.validate(req.params.id);
  
  if (error) {
    const validationError = new ValidationError('Invalid task ID format', {
      field: 'id',
      message: error.message,
    });
    return next(validationError);
  }
  
  next();
};

/**
 * Middleware to validate login credentials
 */
export const validateLogin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { error } = loginSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    return next(error);
  }
  
  next();
};

/**
 * Middleware to validate sort query parameters
 */
export const validateSortQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { error, value } = sortQuerySchema.validate(req.query, { abortEarly: false });
  
  if (error) {
    return next(error);
  }
  
  // Attach validated values back to query
  req.query = value;
  next();
};
