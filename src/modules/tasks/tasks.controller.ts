import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto, FilterTaskDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface RequestWithUser extends ExpressRequest {
  user: {
    id: string;
    email: string;
    [key: string]: unknown;
  };
}

@ApiTags('tasks')
@ApiBearerAuth('JWT-auth')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new task' })
  @ApiResponse({
    status: 201,
    description: 'Task created successfully (triggers email notification)',
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        task_id: 'task-01',
        user_id: '123e4567-e89b-12d3-a456-426614174001',
        title: 'Complete project documentation',
        description: 'Write comprehensive API documentation',
        status: 'todo',
        due_date: '2025-10-31',
        created_at: '2025-10-24T10:00:00.000Z',
        updated_at: '2025-10-24T10:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Request() req: RequestWithUser, @Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create(req.user.id, createTaskDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all tasks for current user with pagination, filtering, and sorting',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10, max: 100)',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['todo', 'in_progress', 'done'],
    description: 'Filter by task status',
  })
  @ApiQuery({
    name: 'dueDateFrom',
    required: false,
    type: String,
    description: 'Filter tasks with due date from (YYYY-MM-DD)',
  })
  @ApiQuery({
    name: 'dueDateTo',
    required: false,
    type: String,
    description: 'Filter tasks with due date until (YYYY-MM-DD)',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search in title and description',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['created_at', 'updated_at', 'due_date', 'title', 'status'],
    description: 'Sort by field (default: created_at)',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    enum: ['asc', 'desc'],
    description: 'Sort order (default: desc)',
  })
  @ApiResponse({
    status: 200,
    description: 'Paginated, filtered, and sorted list of tasks',
    schema: {
      example: {
        data: [
          {
            id: '123e4567-e89b-12d3-a456-426614174000',
            task_id: 'task-01',
            user_id: '123e4567-e89b-12d3-a456-426614174001',
            title: 'Complete project documentation',
            description: 'Write comprehensive API documentation',
            status: 'todo',
            due_date: '2025-10-31',
            created_at: '2025-10-24T10:00:00.000Z',
            updated_at: '2025-10-24T10:00:00.000Z',
          },
        ],
        meta: {
          page: 1,
          limit: 10,
          total: 50,
          totalPages: 5,
          hasNextPage: true,
          hasPreviousPage: false,
        },
      },
    },
  })
  findAll(@Request() req: RequestWithUser, @Query() filterDto: FilterTaskDto) {
    return this.tasksService.findAll(req.user.id, filterDto.page, filterDto.limit, filterDto);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get task summary statistics with pagination' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10, max: 100)',
  })
  @ApiResponse({
    status: 200,
    description: 'Task statistics summary with pagination',
    schema: {
      example: {
        newTasks: {
          data: [],
          meta: {
            page: 1,
            limit: 10,
            total: 5,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        },
        completedTasks: {
          data: [],
          meta: {
            page: 1,
            limit: 10,
            total: 15,
            totalPages: 2,
            hasNextPage: true,
            hasPreviousPage: false,
          },
        },
        overdueTasks: {
          data: [],
          meta: {
            page: 1,
            limit: 10,
            total: 3,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        },
        total: 50,
      },
    },
  })
  getSummary(@Request() req: RequestWithUser, @Query() filterDto: FilterTaskDto) {
    return this.tasksService.getTasksSummary(req.user.id, filterDto.page, filterDto.limit);
  }

  @Get('status-summary')
  @ApiOperation({ summary: 'Get task summary grouped by status (TODO, IN_PROGRESS, DONE)' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10, max: 100)',
  })
  @ApiResponse({
    status: 200,
    description: 'Task summary grouped by status with total count and task details',
    schema: {
      example: {
        todo: {
          data: [
            {
              id: '123e4567-e89b-12d3-a456-426614174000',
              task_id: 'task-01',
              user_id: '123e4567-e89b-12d3-a456-426614174001',
              title: 'Complete project documentation',
              description: 'Write comprehensive API documentation',
              status: 'todo',
              due_date: '2025-10-31',
              created_at: '2025-10-24T10:00:00.000Z',
              updated_at: '2025-10-24T10:00:00.000Z',
            },
          ],
          meta: {
            page: 1,
            limit: 10,
            total: 15,
            totalPages: 2,
            hasNextPage: true,
            hasPreviousPage: false,
          },
        },
        inProgress: {
          data: [
            {
              id: '223e4567-e89b-12d3-a456-426614174000',
              task_id: 'task-02',
              user_id: '123e4567-e89b-12d3-a456-426614174001',
              title: 'Review code changes',
              description: 'Review pull requests',
              status: 'in_progress',
              due_date: '2025-10-28',
              created_at: '2025-10-23T10:00:00.000Z',
              updated_at: '2025-10-24T10:00:00.000Z',
            },
          ],
          meta: {
            page: 1,
            limit: 10,
            total: 8,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        },
        done: {
          data: [
            {
              id: '323e4567-e89b-12d3-a456-426614174000',
              task_id: 'task-03',
              user_id: '123e4567-e89b-12d3-a456-426614174001',
              title: 'Setup development environment',
              description: 'Install required tools and dependencies',
              status: 'done',
              due_date: '2025-10-20',
              created_at: '2025-10-19T10:00:00.000Z',
              updated_at: '2025-10-20T10:00:00.000Z',
            },
          ],
          meta: {
            page: 1,
            limit: 10,
            total: 27,
            totalPages: 3,
            hasNextPage: true,
            hasPreviousPage: false,
          },
        },
        total: 50,
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getStatusSummary(@Request() req: RequestWithUser, @Query() filterDto: FilterTaskDto) {
    return this.tasksService.getTasksByStatus(req.user.id, filterDto.page, filterDto.limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific task by ID' })
  @ApiParam({ name: 'id', description: 'Task UUID' })
  @ApiResponse({
    status: 200,
    description: 'Task details',
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        task_id: 'task-01',
        user_id: '123e4567-e89b-12d3-a456-426614174001',
        title: 'Complete project documentation',
        description: 'Write comprehensive API documentation',
        status: 'todo',
        due_date: '2025-10-31',
        created_at: '2025-10-24T10:00:00.000Z',
        updated_at: '2025-10-24T10:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Task not found' })
  findOne(@Request() req: RequestWithUser, @Param('id') id: string) {
    return this.tasksService.findOne(req.user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a task' })
  @ApiParam({ name: 'id', description: 'Task UUID' })
  @ApiResponse({
    status: 200,
    description: 'Task updated successfully',
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        task_id: 'task-01',
        user_id: '123e4567-e89b-12d3-a456-426614174001',
        title: 'Updated task title',
        description: 'Updated description',
        status: 'in_progress',
        due_date: '2025-11-01',
        created_at: '2025-10-24T10:00:00.000Z',
        updated_at: '2025-10-24T11:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Task not found' })
  update(
    @Request() req: RequestWithUser,
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ) {
    return this.tasksService.update(req.user.id, id, updateTaskDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a task' })
  @ApiParam({ name: 'id', description: 'Task UUID' })
  @ApiResponse({ status: 200, description: 'Task deleted successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  remove(@Request() req: RequestWithUser, @Param('id') id: string) {
    return this.tasksService.remove(req.user.id, id);
  }
}
