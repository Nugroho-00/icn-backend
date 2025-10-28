import { Injectable, Logger } from '@nestjs/common';
import { SupabaseService } from '../common/supabase.service';
import { CreateTaskDto, UpdateTaskDto, TaskStatus, FilterTaskDto, SortOrder } from './dto';
import { EmailService } from '../email/email.service';
import { PaginationHelper } from '../../common/utils/pagination.helper';
import { PaginatedResponse } from '../../common/dto/pagination.dto';
import {
  TaskNotFoundException,
  TaskCreationException,
  TaskUpdateException,
  TaskDeleteException,
  TaskValidationException,
} from './exceptions/task.exceptions';
import { DatabaseException } from '../../common/exceptions/common.exceptions';

export interface Task {
  id: string;
  task_id: string;
  user_id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  due_date?: string;
  created_at: string;
  updated_at: string;
}

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private supabaseService: SupabaseService,
    private emailService: EmailService,
  ) {}

  private async generateTaskId(userId: string): Promise<string> {
    try {
      // Get all existing task_ids for this user, ordered by task_id
      const result = await this.supabaseService
        .from('tasks')
        .select('task_id')
        .eq('user_id', userId)
        .order('task_id', { ascending: true });

      if (result.error) {
        this.logger.error(`Failed to fetch task IDs: ${result.error.message}`);
        throw new DatabaseException('Failed to generate task ID');
      }

      const existingTaskIds = (result.data || [])
        .map((task) => {
          const match = task.task_id?.match(/^task-(\d+)$/);
          return match ? parseInt(match[1], 10) : null;
        })
        .filter((num): num is number => num !== null)
        .sort((a, b) => a - b);

      let nextNumber = 1;
      for (const num of existingTaskIds) {
        if (num === nextNumber) {
          nextNumber++;
        } else if (num > nextNumber) {
          break;
        }
      }

      return `task-${nextNumber.toString().padStart(2, '0')}`;
    } catch (error) {
      if (error instanceof DatabaseException) {
        throw error;
      }
      this.logger.error(`Unexpected error generating task ID: ${error}`);
      throw new DatabaseException('Failed to generate task ID');
    }
  }

  async create(userId: string, createTaskDto: CreateTaskDto): Promise<Task> {
    try {
      // Validate input
      if (!createTaskDto.title?.trim()) {
        throw new TaskValidationException('Task title cannot be empty');
      }

      if (createTaskDto.due_date) {
        const dueDate = new Date(createTaskDto.due_date);
        if (isNaN(dueDate.getTime())) {
          throw new TaskValidationException('Invalid due date format');
        }
      }

      // Generate unique task_id
      const taskId = await this.generateTaskId(userId);

      const result = await this.supabaseService
        .from('tasks')
        .insert({
          user_id: userId,
          task_id: taskId,
          title: createTaskDto.title,
          description: createTaskDto.description,
          status: createTaskDto.status || TaskStatus.TODO,
          due_date: createTaskDto.due_date,
        })
        .select()
        .single();

      if (result.error) {
        this.logger.error(`Failed to create task: ${result.error.message}`);
        throw new TaskCreationException(result.error.message);
      }

      if (!result.data) {
        throw new TaskCreationException('Task creation returned no data');
      }

      const task = result.data as Task;

      // Get user email for notification
      try {
        const userResult = await this.supabaseService
          .from('users')
          .select('email')
          .eq('id', userId)
          .single();

        if (userResult.data?.email) {
          // Send email notification (non-blocking)
          await this.emailService
            .sendTaskCreatedNotification(userResult.data.email as string, task)
            .catch((error) => {
              this.logger.warn(`Failed to send email notification: ${error.message}`);
            });
        }
      } catch (error) {
        // Email notification failure shouldn't fail task creation
        this.logger.warn(`Failed to get user email: ${error}`);
      }

      return task;
    } catch (error) {
      if (error instanceof TaskValidationException || error instanceof TaskCreationException) {
        throw error;
      }
      this.logger.error(`Unexpected error creating task: ${error}`);
      throw new TaskCreationException('An unexpected error occurred while creating the task');
    }
  }

  async findAll(
    userId: string,
    page?: number,
    limit?: number,
    filters?: FilterTaskDto,
  ): Promise<PaginatedResponse<Task>> {
    try {
      const { page: normalizedPage, limit: normalizedLimit } = PaginationHelper.normalizePagination(
        page,
        limit,
      );

      const offset = PaginationHelper.calculateOffset(normalizedPage, normalizedLimit);

      // Build base query for counting
      let countQuery = this.supabaseService
        .from('tasks')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      // Build base query for data
      let dataQuery = this.supabaseService.from('tasks').select('*').eq('user_id', userId);

      // Apply filters
      if (filters) {
        // Filter by status
        if (filters.status) {
          countQuery = countQuery.eq('status', filters.status);
          dataQuery = dataQuery.eq('status', filters.status);
        }

        // Filter by due date range
        if (filters.dueDateFrom) {
          const fromDate = new Date(filters.dueDateFrom);
          if (isNaN(fromDate.getTime())) {
            throw new TaskValidationException('Invalid dueDateFrom format');
          }
          countQuery = countQuery.gte('due_date', filters.dueDateFrom);
          dataQuery = dataQuery.gte('due_date', filters.dueDateFrom);
        }

        if (filters.dueDateTo) {
          const toDate = new Date(filters.dueDateTo);
          if (isNaN(toDate.getTime())) {
            throw new TaskValidationException('Invalid dueDateTo format');
          }
          countQuery = countQuery.lte('due_date', filters.dueDateTo);
          dataQuery = dataQuery.lte('due_date', filters.dueDateTo);
        }

        // Search in title and description
        if (filters.search) {
          const searchTerm = `%${filters.search}%`;
          countQuery = countQuery.or(`title.ilike.${searchTerm},description.ilike.${searchTerm}`);
          dataQuery = dataQuery.or(`title.ilike.${searchTerm},description.ilike.${searchTerm}`);
        }

        // Apply sorting
        const sortBy = filters.sortBy || 'created_at';
        const sortOrder = filters.sortOrder || SortOrder.DESC;
        const ascending = sortOrder === SortOrder.ASC;

        dataQuery = dataQuery.order(sortBy, { ascending });
      } else {
        // Default sorting if no filters provided
        dataQuery = dataQuery.order('created_at', { ascending: false });
      }

      // Get total count
      const countResult = await countQuery;
      if (countResult.error) {
        this.logger.error(`Failed to count tasks: ${countResult.error.message}`);
        throw new DatabaseException('Failed to retrieve task count');
      }
      const totalCount = countResult.count || 0;

      // Get paginated data
      const result = await dataQuery.range(offset, offset + normalizedLimit - 1);

      if (result.error) {
        this.logger.error(`Failed to fetch tasks: ${result.error.message}`);
        throw new DatabaseException('Failed to retrieve tasks');
      }

      const tasks = (result.data as Task[]) || [];

      return PaginationHelper.buildResponse(tasks, normalizedPage, normalizedLimit, totalCount);
    } catch (error) {
      if (error instanceof TaskValidationException || error instanceof DatabaseException) {
        throw error;
      }
      this.logger.error(`Unexpected error fetching tasks: ${error}`);
      throw new DatabaseException('An unexpected error occurred while fetching tasks');
    }
  }

  async findOne(userId: string, id: string): Promise<Task> {
    try {
      if (!id) {
        throw new TaskValidationException('Task ID is required');
      }

      const result = await this.supabaseService
        .from('tasks')
        .select('*')
        .eq('id', id)
        .eq('user_id', userId)
        .single();

      if (result.error) {
        this.logger.error(`Failed to fetch task ${id}: ${result.error.message}`);
        throw new TaskNotFoundException(id);
      }

      if (!result.data) {
        throw new TaskNotFoundException(id);
      }

      return result.data as Task;
    } catch (error) {
      if (error instanceof TaskValidationException || error instanceof TaskNotFoundException) {
        throw error;
      }
      this.logger.error(`Unexpected error fetching task ${id}: ${error}`);
      throw new DatabaseException('An unexpected error occurred while fetching the task');
    }
  }

  async update(userId: string, id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    try {
      if (!id) {
        throw new TaskValidationException('Task ID is required');
      }

      // Validate due date if provided
      if (updateTaskDto.due_date) {
        const dueDate = new Date(updateTaskDto.due_date);
        if (isNaN(dueDate.getTime())) {
          throw new TaskValidationException('Invalid due date format');
        }
      }

      // Check if task exists and belongs to user
      await this.findOne(userId, id);

      const result = await this.supabaseService
        .from('tasks')
        .update({
          ...updateTaskDto,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single();

      if (result.error) {
        this.logger.error(`Failed to update task ${id}: ${result.error.message}`);
        throw new TaskUpdateException(result.error.message);
      }

      if (!result.data) {
        throw new TaskUpdateException('Task update returned no data');
      }

      return result.data as Task;
    } catch (error) {
      if (
        error instanceof TaskValidationException ||
        error instanceof TaskNotFoundException ||
        error instanceof TaskUpdateException
      ) {
        throw error;
      }
      this.logger.error(`Unexpected error updating task ${id}: ${error}`);
      throw new TaskUpdateException('An unexpected error occurred while updating the task');
    }
  }

  async remove(userId: string, id: string): Promise<void> {
    try {
      if (!id) {
        throw new TaskValidationException('Task ID is required');
      }

      // Check if task exists and belongs to user
      await this.findOne(userId, id);

      const result = await this.supabaseService
        .from('tasks')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (result.error) {
        this.logger.error(`Failed to delete task ${id}: ${result.error.message}`);
        throw new TaskDeleteException(result.error.message);
      }
    } catch (error) {
      if (
        error instanceof TaskValidationException ||
        error instanceof TaskNotFoundException ||
        error instanceof TaskDeleteException
      ) {
        throw error;
      }
      this.logger.error(`Unexpected error deleting task ${id}: ${error}`);
      throw new TaskDeleteException('An unexpected error occurred while deleting the task');
    }
  }

  async getTasksSummary(userId: string, page?: number, limit?: number) {
    try {
      const { page: normalizedPage, limit: normalizedLimit } = PaginationHelper.normalizePagination(
        page,
        limit,
      );

      const offset = PaginationHelper.calculateOffset(normalizedPage, normalizedLimit);

      const result = await this.supabaseService.from('tasks').select('*').eq('user_id', userId);

      if (result.error) {
        this.logger.error(`Failed to fetch tasks for summary: ${result.error.message}`);
        throw new DatabaseException('Failed to retrieve tasks summary');
      }

      const allTasks = (result.data as Task[]) || [];
      const now = new Date();

      const newTasks = allTasks.filter(
        (t) => new Date(t.created_at).toDateString() === now.toDateString(),
      );

      const completedTasks = allTasks.filter((t) => t.status === TaskStatus.DONE);

      const overdueTasks = allTasks.filter(
        (t) => t.due_date && new Date(t.due_date) < now && t.status !== TaskStatus.DONE,
      );

      // Apply pagination to each category
      const paginatedNewTasks = newTasks.slice(offset, offset + normalizedLimit);
      const paginatedCompletedTasks = completedTasks.slice(offset, offset + normalizedLimit);
      const paginatedOverdueTasks = overdueTasks.slice(offset, offset + normalizedLimit);

      return {
        newTasks: PaginationHelper.buildResponse(
          paginatedNewTasks,
          normalizedPage,
          normalizedLimit,
          newTasks.length,
        ),
        completedTasks: PaginationHelper.buildResponse(
          paginatedCompletedTasks,
          normalizedPage,
          normalizedLimit,
          completedTasks.length,
        ),
        overdueTasks: PaginationHelper.buildResponse(
          paginatedOverdueTasks,
          normalizedPage,
          normalizedLimit,
          overdueTasks.length,
        ),
        total: allTasks.length,
      };
    } catch (error) {
      if (error instanceof DatabaseException) {
        throw error;
      }
      this.logger.error(`Unexpected error getting tasks summary: ${error}`);
      throw new DatabaseException('An unexpected error occurred while retrieving tasks summary');
    }
  }

  async getTasksByStatus(userId: string, page?: number, limit?: number) {
    try {
      const { page: normalizedPage, limit: normalizedLimit } = PaginationHelper.normalizePagination(
        page,
        limit,
      );

      const offset = PaginationHelper.calculateOffset(normalizedPage, normalizedLimit);

      const result = await this.supabaseService.from('tasks').select('*').eq('user_id', userId);

      if (result.error) {
        this.logger.error(`Failed to fetch tasks by status: ${result.error.message}`);
        throw new DatabaseException('Failed to retrieve tasks by status');
      }

      const allTasks = (result.data as Task[]) || [];

      // Group tasks by status
      const todoTasks = allTasks.filter((t) => t.status === TaskStatus.TODO);
      const inProgressTasks = allTasks.filter((t) => t.status === TaskStatus.IN_PROGRESS);
      const doneTasks = allTasks.filter((t) => t.status === TaskStatus.DONE);

      // Apply pagination to each category
      const paginatedTodoTasks = todoTasks.slice(offset, offset + normalizedLimit);
      const paginatedInProgressTasks = inProgressTasks.slice(offset, offset + normalizedLimit);
      const paginatedDoneTasks = doneTasks.slice(offset, offset + normalizedLimit);

      return {
        todo: PaginationHelper.buildResponse(
          paginatedTodoTasks,
          normalizedPage,
          normalizedLimit,
          todoTasks.length,
        ),
        in_progress: PaginationHelper.buildResponse(
          paginatedInProgressTasks,
          normalizedPage,
          normalizedLimit,
          inProgressTasks.length,
        ),
        done: PaginationHelper.buildResponse(
          paginatedDoneTasks,
          normalizedPage,
          normalizedLimit,
          doneTasks.length,
        ),
        total: allTasks.length,
      };
    } catch (error) {
      if (error instanceof DatabaseException) {
        throw error;
      }
      this.logger.error(`Unexpected error getting tasks by status: ${error}`);
      throw new DatabaseException('An unexpected error occurred while retrieving tasks by status');
    }
  }
}
