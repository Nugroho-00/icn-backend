/* eslint-disable */
import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { SupabaseService } from '../common/supabase.service';
import { EmailService } from '../email/email.service';
import { CreateTaskDto, TaskStatus } from './dto';

describe('TasksService', () => {
  let service: TasksService;
  let supabaseService: jest.Mocked<SupabaseService>;
  let emailService: jest.Mocked<EmailService>;

  beforeEach(async () => {
    const mockSupabaseService = {
      from: jest.fn(),
    };

    const mockEmailService = {
      sendTaskCreatedNotification: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: SupabaseService,
          useValue: mockSupabaseService,
        },
        {
          provide: EmailService,
          useValue: mockEmailService,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    supabaseService = module.get(SupabaseService);
    emailService = module.get(EmailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new task with auto-generated task_id', async () => {
      const userId = 'user-123';
      const createTaskDto: CreateTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
        status: TaskStatus.TODO,
      };

      const mockTask = {
        id: 'task-123',
        task_id: 'task-01',
        user_id: userId,
        ...createTaskDto,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const mockProfile = {
        email: 'test@example.com',
      };

      // Mock for task_id generation query (no existing tasks)
      const mockTaskIdQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: [], error: null }),
      };

      const mockInsert = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: mockTask, error: null }),
      };

      const mockProfileSelect = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: mockProfile, error: null }),
      };

      // @ts-expect-error - Mock data types
      supabaseService.from.mockReturnValueOnce(mockTaskIdQuery);
      // @ts-expect-error - Mock data types
      supabaseService.from.mockReturnValueOnce(mockInsert);
      // @ts-expect-error - Mock data types
      supabaseService.from.mockReturnValueOnce(mockProfileSelect);

      const result = await service.create(userId, createTaskDto);

      expect(result).toEqual(mockTask);
      expect(result.task_id).toBe('task-01');
      expect(emailService.sendTaskCreatedNotification).toHaveBeenCalledWith<
        [string, typeof mockTask]
      >(mockProfile.email, mockTask);
    });

    it('should generate sequential task_id', async () => {
      const userId = 'user-123';
      const createTaskDto: CreateTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
        status: TaskStatus.TODO,
      };

      const existingTasks = [{ task_id: 'task-01' }, { task_id: 'task-02' }];

      const mockTask = {
        id: 'task-456',
        task_id: 'task-03',
        user_id: userId,
        ...createTaskDto,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const mockProfile = {
        email: 'test@example.com',
      };

      // Mock for task_id generation query (existing tasks)
      const mockTaskIdQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: existingTasks, error: null }),
      };

      const mockInsert = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: mockTask, error: null }),
      };

      const mockProfileSelect = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: mockProfile, error: null }),
      };

      // @ts-expect-error - Mock data types
      supabaseService.from.mockReturnValueOnce(mockTaskIdQuery);
      // @ts-expect-error - Mock data types
      supabaseService.from.mockReturnValueOnce(mockInsert);
      // @ts-expect-error - Mock data types
      supabaseService.from.mockReturnValueOnce(mockProfileSelect);

      const result = await service.create(userId, createTaskDto);

      expect(result.task_id).toBe('task-03');
    });

    it('should fill gaps in task_id when task is deleted', async () => {
      const userId = 'user-123';
      const createTaskDto: CreateTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
        status: TaskStatus.TODO,
      };

      // Gap at task-02 (deleted)
      const existingTasks = [
        { task_id: 'task-01' },
        { task_id: 'task-03' },
        { task_id: 'task-04' },
      ];

      const mockTask = {
        id: 'task-789',
        task_id: 'task-02',
        user_id: userId,
        ...createTaskDto,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const mockProfile = {
        email: 'test@example.com',
      };

      // Mock for task_id generation query
      const mockTaskIdQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: existingTasks, error: null }),
      };

      const mockInsert = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: mockTask, error: null }),
      };

      const mockProfileSelect = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: mockProfile, error: null }),
      };

      // @ts-expect-error - Mock data types
      supabaseService.from.mockReturnValueOnce(mockTaskIdQuery);
      // @ts-expect-error - Mock data types
      supabaseService.from.mockReturnValueOnce(mockInsert);
      // @ts-expect-error - Mock data types
      supabaseService.from.mockReturnValueOnce(mockProfileSelect);

      const result = await service.create(userId, createTaskDto);

      expect(result.task_id).toBe('task-02');
    });
  });

  describe('findAll', () => {
    it('should return paginated tasks for a user', async () => {
      const userId = 'user-123';
      const mockTasks = [
        {
          id: 'task-1',
          task_id: 'task-01',
          user_id: userId,
          title: 'Task 1',
          status: TaskStatus.TODO,
          created_at: '2025-10-25T10:00:00Z',
          updated_at: '2025-10-25T10:00:00Z',
        },
        {
          id: 'task-2',
          task_id: 'task-02',
          user_id: userId,
          title: 'Task 2',
          status: TaskStatus.DONE,
          created_at: '2025-10-25T11:00:00Z',
          updated_at: '2025-10-25T11:00:00Z',
        },
      ];

      // Mock for count query
      const mockCountQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
      };
      mockCountQuery.eq.mockResolvedValue({ count: 2, error: null });

      // Mock for data query
      const mockDataQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockResolvedValue({ data: mockTasks, error: null }),
      };

      // @ts-expect-error - Mock data type
      supabaseService.from.mockReturnValueOnce(mockCountQuery);
      // @ts-expect-error - Mock data type
      supabaseService.from.mockReturnValueOnce(mockDataQuery);

      const result = await service.findAll(userId, 1, 10);

      expect(result.data).toEqual(mockTasks);
      expect(result.meta.total).toBe(2);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
    });
  });

  describe('getTasksByStatus', () => {
    it('should return tasks grouped by status with pagination', async () => {
      const userId = 'user-123';
      const mockTasks = [
        {
          id: 'task-1',
          task_id: 'task-01',
          user_id: userId,
          title: 'Todo Task',
          status: TaskStatus.TODO,
          created_at: '2025-10-25T10:00:00Z',
          updated_at: '2025-10-25T10:00:00Z',
        },
        {
          id: 'task-2',
          task_id: 'task-02',
          user_id: userId,
          title: 'In Progress Task',
          status: TaskStatus.IN_PROGRESS,
          created_at: '2025-10-25T11:00:00Z',
          updated_at: '2025-10-25T11:00:00Z',
        },
        {
          id: 'task-3',
          task_id: 'task-03',
          user_id: userId,
          title: 'Done Task',
          status: TaskStatus.DONE,
          created_at: '2025-10-25T12:00:00Z',
          updated_at: '2025-10-25T12:00:00Z',
        },
      ];

      const mockQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ data: mockTasks, error: null }),
      };

      // @ts-expect-error - Mock data type
      supabaseService.from.mockReturnValueOnce(mockQuery);

      const result = await service.getTasksByStatus(userId, 1, 10);

      expect(result.todo.data).toHaveLength(1);
      expect(result.todo.data[0].status).toBe(TaskStatus.TODO);
      expect(result.todo.meta.total).toBe(1);

      expect(result.inProgress.data).toHaveLength(1);
      expect(result.inProgress.data[0].status).toBe(TaskStatus.IN_PROGRESS);
      expect(result.inProgress.meta.total).toBe(1);

      expect(result.done.data).toHaveLength(1);
      expect(result.done.data[0].status).toBe(TaskStatus.DONE);
      expect(result.done.meta.total).toBe(1);

      expect(result.total).toBe(3);
    });

    it('should handle empty status groups', async () => {
      const userId = 'user-123';
      const mockTasks = [
        {
          id: 'task-1',
          task_id: 'task-01',
          user_id: userId,
          title: 'Todo Task',
          status: TaskStatus.TODO,
          created_at: '2025-10-25T10:00:00Z',
          updated_at: '2025-10-25T10:00:00Z',
        },
      ];

      const mockQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ data: mockTasks, error: null }),
      };

      // @ts-expect-error - Mock data type
      supabaseService.from.mockReturnValueOnce(mockQuery);

      const result = await service.getTasksByStatus(userId, 1, 10);

      expect(result.todo.data).toHaveLength(1);
      expect(result.inProgress.data).toHaveLength(0);
      expect(result.inProgress.meta.total).toBe(0);
      expect(result.done.data).toHaveLength(0);
      expect(result.done.meta.total).toBe(0);
      expect(result.total).toBe(1);
    });

    it('should apply pagination correctly to each status group', async () => {
      const userId = 'user-123';
      // Create 15 TODO tasks, 8 IN_PROGRESS tasks, 5 DONE tasks
      const mockTasks = [
        ...Array.from({ length: 15 }, (_, i) => ({
          id: `task-todo-${i}`,
          task_id: `task-${i + 1}`,
          user_id: userId,
          title: `Todo Task ${i + 1}`,
          status: TaskStatus.TODO,
          created_at: '2025-10-25T10:00:00Z',
          updated_at: '2025-10-25T10:00:00Z',
        })),
        ...Array.from({ length: 8 }, (_, i) => ({
          id: `task-progress-${i}`,
          task_id: `task-${i + 16}`,
          user_id: userId,
          title: `In Progress Task ${i + 1}`,
          status: TaskStatus.IN_PROGRESS,
          created_at: '2025-10-25T11:00:00Z',
          updated_at: '2025-10-25T11:00:00Z',
        })),
        ...Array.from({ length: 5 }, (_, i) => ({
          id: `task-done-${i}`,
          task_id: `task-${i + 24}`,
          user_id: userId,
          title: `Done Task ${i + 1}`,
          status: TaskStatus.DONE,
          created_at: '2025-10-25T12:00:00Z',
          updated_at: '2025-10-25T12:00:00Z',
        })),
      ];

      const mockQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ data: mockTasks, error: null }),
      };

      // @ts-expect-error - Mock data type
      supabaseService.from.mockReturnValueOnce(mockQuery);

      const result = await service.getTasksByStatus(userId, 1, 10);

      // Page 1, limit 10: should return first 10 items of each category
      expect(result.todo.data).toHaveLength(10);
      expect(result.todo.meta.total).toBe(15);
      expect(result.todo.meta.totalPages).toBe(2);
      expect(result.todo.meta.hasNextPage).toBe(true);

      expect(result.inProgress.data).toHaveLength(8);
      expect(result.inProgress.meta.total).toBe(8);
      expect(result.inProgress.meta.totalPages).toBe(1);
      expect(result.inProgress.meta.hasNextPage).toBe(false);

      expect(result.done.data).toHaveLength(5);
      expect(result.done.meta.total).toBe(5);

      expect(result.total).toBe(28);
    });
  });
});
