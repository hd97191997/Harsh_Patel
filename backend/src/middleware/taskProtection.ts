import { Request, Response, NextFunction } from 'express';
import { getTaskById } from '../models/task.model';
import { ForbiddenError } from '../utils/customErrors';
import { ERROR_CODES } from '../constants/errorCodes';

/**
 * Middleware to prevent editing completed tasks
 * Only allows changing the 'completed' status back to false
 */
export const preventCompletedTaskEdit = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const { id } = req.params;
    const task = getTaskById(id);

    // If task is not completed, allow all edits
    if (!task.completed) {
      return next();
    }

    // Task is completed - check what fields are being updated
    const updateFields = Object.keys(req.body);
    
    // If only updating 'completed' field, allow it
    if (updateFields.length === 1 && updateFields[0] === 'completed') {
      return next();
    }

    // If trying to update other fields, block it
    throw new ForbiddenError(
      'Cannot edit completed task. Only the "completed" status can be changed.',
      ERROR_CODES.COMPLETED_TASK_EDIT_FORBIDDEN
    );
  } catch (error) {
    next(error);
  }
};
