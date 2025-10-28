/* eslint-disable */
import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TaskStatus } from './dto';

describe('TasksController', () => {
  let controller: TasksController;
  let service: jest.Mocked<TasksService>;

  const mockTask = {
    id: 'task-123',
    task_id: 'task-01',
    user_id: 'user-123',
    title: 'Test Task',
    description: 'Test Description',
    status: TaskStatus.TODO,
    due_date: '2025-10-31',
    created_at: '2025-10-25T10:00:00Z',
    updated_at: '2025-10-25T10:00:00Z',
  };

  const mockRequest = {
    user: {
      id: 'user-123',
      email: 'test@test.com',
    },
  };

  beforeEach(async () => {
    const mockTasksService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      getTasksSummary: jest.fn(),
      getTasksByStatus: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        {
          provide: TasksService,
          useValue: mockTasksService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn().mockReturnValue(true) })
      .compile();

    controller = module.get<TasksController>(TasksController);
    service = module.get(TasksService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new task', async () => {
      const createDto = {
        title: 'Test Task',
        description: 'Test Description',
        status: TaskStatus.TODO,
        due_date: '2025-10-31',
      };

      service.create.mockResolvedValue(mockTask);

      const result = await controller.create(mockRequest as any, createDto);

      expect(service.create).toHaveBeenCalledWith('user-123', createDto);
      expect(result).toEqual(mockTask);
    });
  });

  describe('findAll', () => {
    it('should return paginated tasks', async () => {
      const paginatedResponse = {
        data: [mockTask],
        meta: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      };

      service.findAll.mockResolvedValue(paginatedResponse);

      const filterDto = { page: 1, limit: 10 };
      const result = await controller.findAll(mockRequest as any, filterDto);

      expect(service.findAll).toHaveBeenCalledWith('user-123', 1, 10, filterDto);
      expect(result).toEqual(paginatedResponse);
    });

    it('should apply filters when provided', async () => {
      const paginatedResponse = {
        data: [mockTask],
        meta: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      };

      service.findAll.mockResolvedValue(paginatedResponse);

      const filterDto = {
        page: 1,
        limit: 10,
        status: TaskStatus.TODO,
        search: 'test',
      };

      const result = await controller.findAll(mockRequest as any, filterDto);

      expect(service.findAll).toHaveBeenCalledWith('user-123', 1, 10, filterDto);
      expect(result).toEqual(paginatedResponse);
    });
  });

  describe('findOne', () => {
    it('should return a single task', async () => {
      service.findOne.mockResolvedValue(mockTask);

      const result = await controller.findOne(mockRequest as any, 'task-123');

      expect(service.findOne).toHaveBeenCalledWith('user-123', 'task-123');
      expect(result).toEqual(mockTask);
    });
  });

  describe('update', () => {
    it('should update a task', async () => {
      const updateDto = {
        title: 'Updated Task',
        status: TaskStatus.IN_PROGRESS,
      };

      const updatedTask = { ...mockTask, ...updateDto };
      service.update.mockResolvedValue(updatedTask);

      const result = await controller.update(mockRequest as any, 'task-123', updateDto);

      expect(service.update).toHaveBeenCalledWith('user-123', 'task-123', updateDto);
      expect(result).toEqual(updatedTask);
    });
  });

  describe('remove', () => {
    it('should delete a task', async () => {
      service.remove.mockResolvedValue(undefined);

      await controller.remove(mockRequest as any, 'task-123');

      expect(service.remove).toHaveBeenCalledWith('user-123', 'task-123');
    });
  });

  describe('getSummary', () => {
    it('should return task summary', async () => {
      const summary = {
        newTasks: {
          data: [mockTask],
          meta: {
            page: 1,
            limit: 10,
            total: 1,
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
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        },
        overdueTasks: {
          data: [],
          meta: {
            page: 1,
            limit: 10,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        },
        total: 5,
      };

      service.getTasksSummary.mockResolvedValue(summary);

      const filterDto = { page: 1, limit: 10 };
      const result = await controller.getSummary(mockRequest as any, filterDto);

      expect(service.getTasksSummary).toHaveBeenCalledWith('user-123', 1, 10);
      expect(result).toEqual(summary);
    });
  });

  describe('getStatusSummary', () => {
    it('should return task summary grouped by status', async () => {
      const statusSummary = {
        todo: {
          data: [mockTask],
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
              ...mockTask,
              id: 'task-456',
              status: TaskStatus.IN_PROGRESS,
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
              ...mockTask,
              id: 'task-789',
              status: TaskStatus.DONE,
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
      };

      service.getTasksByStatus.mockResolvedValue(statusSummary);

      const filterDto = { page: 1, limit: 10 };
      const result = await controller.getStatusSummary(mockRequest as any, filterDto);

      expect(service.getTasksByStatus).toHaveBeenCalledWith('user-123', 1, 10);
      expect(result).toEqual(statusSummary);
      expect(result.todo.meta.total).toBe(15);
      expect(result.inProgress.meta.total).toBe(8);
      expect(result.done.meta.total).toBe(27);
      expect(result.total).toBe(50);
    });

    it('should handle empty status groups', async () => {
      const statusSummary = {
        todo: {
          data: [],
          meta: {
            page: 1,
            limit: 10,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        },
        inProgress: {
          data: [],
          meta: {
            page: 1,
            limit: 10,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        },
        done: {
          data: [],
          meta: {
            page: 1,
            limit: 10,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        },
        total: 0,
      };

      service.getTasksByStatus.mockResolvedValue(statusSummary);

      const filterDto = { page: 1, limit: 10 };
      const result = await controller.getStatusSummary(mockRequest as any, filterDto);

      expect(service.getTasksByStatus).toHaveBeenCalledWith('user-123', 1, 10);
      expect(result.total).toBe(0);
    });
  });
});
