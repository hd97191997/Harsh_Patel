import { v4 as uuidv4 } from 'uuid';
import { TaskNotFoundError } from '../utils/customErrors';

/**
 * Task priority levels
 */
export type Priority = 'low' | 'medium' | 'high';

/**
 * Task interface
 */
export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * DTO for creating a new task
 */
export interface CreateTaskDto {
  title: string;
  description?: string;
  priority?: Priority;
  dueDate?: string;
  completed?: boolean;
}

/**
 * DTO for updating an existing task
 */
export interface UpdateTaskDto {
  title?: string;
  description?: string;
  priority?: Priority;
  dueDate?: string | null;
  completed?: boolean;
}

/**
 * In-memory task storage
 */
let tasks: Task[] = [];

/**
 * Priority weight map for sorting
 */
const priorityWeight: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

/**
 * Get all tasks with optional sorting
 * @param sortBy Field to sort by
 * @param order Sort order (asc or desc)
 */
export const getAllTasks = (sortBy?: string, order: 'asc' | 'desc' = 'asc'): Task[] => {
  // Return unsorted if no sorting specified
  if (!sortBy) {
    return [...tasks];
  }

  // Create a shallow copy for sorting
  const sortedTasks = [...tasks];

  sortedTasks.sort((a, b) => {
    let compareResult = 0;

    switch (sortBy) {
      case 'priority':
        compareResult = priorityWeight[a.priority] - priorityWeight[b.priority];
        break;

      case 'dueDate':
        // Handle null values (nulls last for asc, first for desc)
        if (a.dueDate === null && b.dueDate === null) compareResult = 0;
        else if (a.dueDate === null) compareResult = 1;
        else if (b.dueDate === null) compareResult = -1;
        else compareResult = a.dueDate.getTime() - b.dueDate.getTime();
        break;

      case 'createdAt':
        compareResult = a.createdAt.getTime() - b.createdAt.getTime();
        break;

      case 'updatedAt':
        compareResult = a.updatedAt.getTime() - b.updatedAt.getTime();
        break;

      case 'completed':
        compareResult = (a.completed === b.completed) ? 0 : a.completed ? 1 : -1;
        break;

      case 'title':
        compareResult = a.title.localeCompare(b.title);
        break;

      default:
        compareResult = 0;
    }

    // Apply sort order
    return order === 'desc' ? -compareResult : compareResult;
  });

  return sortedTasks;
};

/**
 * Get task by ID
 * @throws TaskNotFoundError if task doesn't exist
 */
export const getTaskById = (id: string): Task => {
  const task = tasks.find(t => t.id === id);
  if (!task) {
    throw new TaskNotFoundError(id);
  }
  return task;
};

/**
 * Add a new task
 */
export const addTask = (taskData: CreateTaskDto): Task => {
  const defaultPriority = (process.env.TASK_DEFAULT_PRIORITY || 'medium') as Priority;
  
  const newTask: Task = {
    id: uuidv4(),
    title: taskData.title,
    description: taskData.description || '',
    completed: taskData.completed || false,
    priority: taskData.priority || defaultPriority,
    dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  tasks.push(newTask);
  return newTask;
};

/**
 * Update task by ID
 * @throws TaskNotFoundError if task doesn't exist
 */
export const updateTaskById = (id: string, updates: UpdateTaskDto): Task => {
  const taskIndex = tasks.findIndex(t => t.id === id);
  
  if (taskIndex === -1) {
    throw new TaskNotFoundError(id);
  }

  const existingTask = tasks[taskIndex];
  
  // Handle dueDate update (can be null to clear it)
  let updatedDueDate = existingTask.dueDate;
  if ('dueDate' in updates) {
    updatedDueDate = updates.dueDate ? new Date(updates.dueDate) : null;
  }

  const updatedTask: Task = {
    ...existingTask,
    ...updates,
    dueDate: updatedDueDate,
    updatedAt: new Date(),
  };

  tasks[taskIndex] = updatedTask;
  return updatedTask;
};

/**
 * Delete task by ID
 * @throws TaskNotFoundError if task doesn't exist
 */
export const deleteTaskById = (id: string): void => {
  const taskIndex = tasks.findIndex(t => t.id === id);
  
  if (taskIndex === -1) {
    throw new TaskNotFoundError(id);
  }

  tasks.splice(taskIndex, 1);
};

/**
 * Clear all tasks (useful for testing)
 */
export const clearAllTasks = (): void => {
  tasks = [];
};
