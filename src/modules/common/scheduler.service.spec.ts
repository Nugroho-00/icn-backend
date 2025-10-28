/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { SchedulerService } from './scheduler.service';
import { EmailService } from '../email/email.service';
import { SupabaseService } from './supabase.service';
import { TasksService } from '../tasks/tasks.service';

describe('SchedulerService', () => {
  let service: SchedulerService;
  let emailService: jest.Mocked<EmailService>;
  let supabaseService: jest.Mocked<SupabaseService>;
  let tasksService: jest.Mocked<TasksService>;

  beforeEach(async () => {
    const mockEmailService = {
      sendDailySummary: jest.fn().mockResolvedValue(undefined),
    };

    const mockTasksService = {
      getTasksSummary: jest.fn().mockResolvedValue({
        newTasks: { data: [] },
        completedTasks: { data: [] },
        overdueTasks: { data: [] },
        total: 0,
      }),
    };

    const mockSupabaseService = {
      from: jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SchedulerService,
        {
          provide: EmailService,
          useValue: mockEmailService,
        },
        {
          provide: TasksService,
          useValue: mockTasksService,
        },
        {
          provide: SupabaseService,
          useValue: mockSupabaseService,
        },
      ],
    }).compile();

    service = module.get<SchedulerService>(SchedulerService);
    emailService = module.get(EmailService);
    tasksService = module.get(TasksService);
    supabaseService = module.get(SupabaseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendDailySummary', () => {
    it('should send daily summary to all users', async () => {
      const mockUsers = [
        { id: 'user-1', email: 'user1@test.com' },
        { id: 'user-2', email: 'user2@test.com' },
      ];

      const mockSummary = {
        newTasks: { data: [{ task_id: 'task-01', title: 'New Task' }] },
        completedTasks: { data: [] },
        overdueTasks: { data: [] },
        total: 1,
      };

      supabaseService.from = jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: mockUsers,
          error: null,
        }),
      });

      tasksService.getTasksSummary = jest.fn().mockResolvedValue(mockSummary);

      await service.sendDailySummary();

      expect(tasksService.getTasksSummary).toHaveBeenCalledTimes(2);
      expect(emailService.sendDailySummary).toHaveBeenCalledTimes(2);
    });

    it('should handle empty user list', async () => {
      supabaseService.from = jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      });

      await service.sendDailySummary();

      expect(emailService.sendDailySummary).not.toHaveBeenCalled();
    });

    it('should handle database errors gracefully', async () => {
      supabaseService.from = jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Database connection error' },
        }),
      });

      // Should not throw, just log the error
      await service.sendDailySummary();

      expect(emailService.sendDailySummary).not.toHaveBeenCalled();
    });

    it('should skip users with no email', async () => {
      const mockUsers = [
        { id: 'user-1', email: 'user1@test.com' },
        { id: 'user-2', email: null }, // No email
      ];

      supabaseService.from = jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: mockUsers,
          error: null,
        }),
      });

      await service.sendDailySummary();

      // Should only call once (for user with email)
      expect(emailService.sendDailySummary).toHaveBeenCalledTimes(1);
    });

    it('should continue processing other users if one fails', async () => {
      const mockUsers = [
        { id: 'user-1', email: 'user1@test.com' },
        { id: 'user-2', email: 'user2@test.com' },
      ];

      supabaseService.from = jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: mockUsers,
          error: null,
        }),
      });

      // First call throws error, second succeeds
      emailService.sendDailySummary = jest
        .fn()
        .mockRejectedValueOnce(new Error('Email send failed'))
        .mockResolvedValueOnce(undefined);

      await service.sendDailySummary();

      // Should attempt to send for both users
      expect(emailService.sendDailySummary).toHaveBeenCalledTimes(2);
    });
  });

  describe('Cron Schedule', () => {
    it('should have sendDailySummary method', () => {
      expect(service.sendDailySummary).toBeDefined();
      expect(typeof service.sendDailySummary).toBe('function');
    });

    it('should have sendOverdueReminders method', () => {
      expect(service.sendOverdueReminders).toBeDefined();
      expect(typeof service.sendOverdueReminders).toBe('function');
    });
  });
});
