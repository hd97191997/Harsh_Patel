import { Request, Response, NextFunction } from 'express';
import {
  getAllTasks,
  getTaskById,
  addTask,
  updateTaskById,
  deleteTaskById,
  CreateTaskDto,
  UpdateTaskDto,
} from '../models/task.model';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response';

/**
 * Get all tasks
 * GET /tasks
 * Supports query parameters: sortBy, order
 */
export const getTasks = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const { sortBy, order } = req.query as { sortBy?: string; order?: 'asc' | 'desc' };
    const tasks = getAllTasks(sortBy, order);
    sendSuccess(res, tasks, 'Tasks retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get task by ID
 * GET /tasks/:id
 */
export const getTaskByIdController = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const { id } = req.params;
    const task = getTaskById(id);
    sendSuccess(res, task, 'Task retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new task
 * POST /tasks
 */
export const createTask = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const taskData: CreateTaskDto = req.body;
    const newTask = addTask(taskData);
    sendCreated(res, newTask, 'Task created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update a task by ID
 * PUT /tasks/:id
 */
export const updateTask = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const { id } = req.params;
    const updates: UpdateTaskDto = req.body;
    const updatedTask = updateTaskById(id, updates);
    sendSuccess(res, updatedTask, 'Task updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a task by ID
 * DELETE /tasks/:id
 */
export const deleteTask = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const { id } = req.params;
    deleteTaskById(id);
    sendNoContent(res);
  } catch (error) {
    next(error);
  }
};
