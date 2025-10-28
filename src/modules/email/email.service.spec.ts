/* eslint-disable */
import { Test, TestingModule } from '@nestjs/testing';
import { EmailService } from './email.service';
import { TemplateService } from './template.service';
import { ConfigService } from '../config/config.service';
import { SupabaseService } from '../common/supabase.service';
import { TaskStatus } from '../tasks/dto';

describe('EmailService', () => {
  let service: EmailService;
  let templateService: jest.Mocked<TemplateService>;
  let configService: jest.Mocked<ConfigService>;
  let supabaseService: jest.Mocked<SupabaseService>;
  let mockInsertBuilder: any;

  beforeEach(async () => {
    const mockTemplateService = {
      render: jest.fn().mockReturnValue('<html>Test Email</html>'),
    };

    const mockConfigService = {
      useSmtp: false, // Disable SMTP for tests
      smtpHost: 'smtp.test.com',
      smtpPort: 587,
      smtpUser: 'test@test.com',
      smtpPass: 'password',
      emailFrom: 'noreply@test.com',
    };

    // Mock builder pattern untuk Supabase
    mockInsertBuilder = {
      insert: jest.fn().mockResolvedValue({ data: null, error: null }),
    };

    const mockSupabaseService = {
      from: jest.fn().mockReturnValue(mockInsertBuilder),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailService,
        {
          provide: TemplateService,
          useValue: mockTemplateService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: SupabaseService,
          useValue: mockSupabaseService,
        },
      ],
    }).compile();

    service = module.get<EmailService>(EmailService);
    templateService = module.get(TemplateService);
    configService = module.get(ConfigService);
    supabaseService = module.get(SupabaseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendTaskCreatedNotification', () => {
    it('should send task notification and log to database (mock mode)', async () => {
      const task = {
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

      const mockHtml = '<html>Task Created</html>';
      templateService.render.mockReturnValue(mockHtml);

      await service.sendTaskCreatedNotification('user@test.com', task);

      expect(templateService.render).toHaveBeenCalledWith('task-created', {
        title: task.title,
        description: task.description,
        status: task.status,
        dueDate: expect.any(String),
        createdAt: expect.any(String),
      });

      // Verify email was logged to database
      expect(supabaseService.from).toHaveBeenCalledWith('email_logs');
      expect(mockInsertBuilder.insert).toHaveBeenCalledWith({
        recipient: 'user@test.com',
        subject: 'New Task Created',
        type: 'task_notification',
        status: 'sent',
        message_id: 'mock-message-id',
        error_message: undefined,
      });
    });

    it('should handle tasks without description', async () => {
      const task = {
        id: 'task-123',
        task_id: 'task-01',
        user_id: 'user-123',
        title: 'Test Task',
        status: TaskStatus.TODO,
        created_at: '2025-10-25T10:00:00Z',
        updated_at: '2025-10-25T10:00:00Z',
      };

      await service.sendTaskCreatedNotification('user@test.com', task);

      expect(templateService.render).toHaveBeenCalledWith('task-created', {
        title: task.title,
        description: 'No description',
        status: task.status,
        dueDate: null,
        createdAt: expect.any(String),
      });

      // Verify log was created
      expect(mockInsertBuilder.insert).toHaveBeenCalled();
    });

    it('should handle tasks without due date', async () => {
      const task = {
        id: 'task-123',
        task_id: 'task-01',
        user_id: 'user-123',
        title: 'Test Task',
        description: 'Test Description',
        status: TaskStatus.TODO,
        created_at: '2025-10-25T10:00:00Z',
        updated_at: '2025-10-25T10:00:00Z',
      };

      await service.sendTaskCreatedNotification('user@test.com', task);

      expect(templateService.render).toHaveBeenCalledWith('task-created', {
        title: task.title,
        description: task.description,
        status: task.status,
        dueDate: null,
        createdAt: expect.any(String),
      });
    });
  });

  describe('sendDailySummary', () => {
    it('should send daily summary and log to database (mock mode)', async () => {
      const summaryData = {
        newTasks: [
          {
            id: 'task-1',
            task_id: 'task-01',
            user_id: 'user-123',
            title: 'New Task 1',
            status: TaskStatus.TODO,
            created_at: '2025-10-25T10:00:00Z',
            updated_at: '2025-10-25T10:00:00Z',
          },
        ],
        completedTasks: [
          {
            id: 'task-2',
            task_id: 'task-02',
            user_id: 'user-123',
            title: 'Completed Task',
            status: TaskStatus.DONE,
            created_at: '2025-10-25T10:00:00Z',
            updated_at: '2025-10-25T10:00:00Z',
          },
        ],
        overdueTasks: [],
        total: 10,
      };

      const mockHtml = '<html>Daily Summary</html>';
      templateService.render.mockReturnValue(mockHtml);

      await service.sendDailySummary('user@test.com', summaryData);

      expect(templateService.render).toHaveBeenCalledWith('daily-summary', {
        total: summaryData.total,
        newTasksCount: 1,
        completedTasksCount: 1,
        overdueTasksCount: 0,
        newTasks: [{ title: 'New Task 1' }],
        completedTasks: [{ title: 'Completed Task' }],
        overdueTasks: [],
      });

      // Verify email was logged
      expect(supabaseService.from).toHaveBeenCalledWith('email_logs');
      expect(mockInsertBuilder.insert).toHaveBeenCalledWith({
        recipient: 'user@test.com',
        subject: 'Daily Task Summary',
        type: 'daily_summary',
        status: 'sent',
        message_id: 'mock-message-id',
        error_message: undefined,
      });
    });

    it('should format overdue tasks with due dates', async () => {
      const summaryData = {
        newTasks: [],
        completedTasks: [],
        overdueTasks: [
          {
            id: 'task-3',
            task_id: 'task-03',
            user_id: 'user-123',
            title: 'Overdue Task',
            status: TaskStatus.TODO,
            due_date: '2025-10-20',
            created_at: '2025-10-15T10:00:00Z',
            updated_at: '2025-10-15T10:00:00Z',
          },
        ],
        total: 1,
      };

      await service.sendDailySummary('user@test.com', summaryData);

      expect(templateService.render).toHaveBeenCalledWith('daily-summary', {
        total: summaryData.total,
        newTasksCount: 0,
        completedTasksCount: 0,
        overdueTasksCount: 1,
        newTasks: [],
        completedTasks: [],
        overdueTasks: [
          {
            title: 'Overdue Task',
            dueDate: expect.any(String),
          },
        ],
      });
    });
  });

  describe('Email Logging', () => {
    it('should log email in mock mode with mock-message-id', async () => {
      // configService.useSmtp is already false from beforeEach

      const task = {
        id: 'task-123',
        task_id: 'task-01',
        user_id: 'user-123',
        title: 'Test Task',
        status: TaskStatus.TODO,
        created_at: '2025-10-25T10:00:00Z',
        updated_at: '2025-10-25T10:00:00Z',
      };

      await service.sendTaskCreatedNotification('user@test.com', task);

      expect(mockInsertBuilder.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          message_id: 'mock-message-id',
          status: 'sent',
        }),
      );
    });

    it('should continue execution even if logging fails', async () => {
      // Mock insert to throw error
      mockInsertBuilder.insert.mockRejectedValue(new Error('Database connection lost'));

      const task = {
        id: 'task-123',
        task_id: 'task-01',
        user_id: 'user-123',
        title: 'Test Task',
        status: TaskStatus.TODO,
        created_at: '2025-10-25T10:00:00Z',
        updated_at: '2025-10-25T10:00:00Z',
      };

      // Should not throw error
      await expect(
        service.sendTaskCreatedNotification('user@test.com', task),
      ).resolves.not.toThrow();
    });
  });
});
