import { Test, TestingModule } from '@nestjs/testing';
import { SchedulerController } from './scheduler.controller';
import { SchedulerService } from './scheduler.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

describe('SchedulerController', () => {
  let controller: SchedulerController;
  let schedulerService: SchedulerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SchedulerController],
      providers: [
        {
          provide: SchedulerService,
          useValue: {
            sendDailySummary: jest.fn(),
            sendOverdueReminders: jest.fn(),
          },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn().mockReturnValue(true) })
      .compile();

    controller = module.get<SchedulerController>(SchedulerController);
    schedulerService = module.get<SchedulerService>(SchedulerService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('testDailySummary', () => {
    it('should trigger daily summary job', async () => {
      const sendDailySummarySpy = jest.spyOn(schedulerService, 'sendDailySummary');
      const result = await controller.testDailySummary();

      expect(sendDailySummarySpy).toHaveBeenCalled();
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('timestamp');
    });
  });

  describe('testOverdueReminders', () => {
    it('should trigger overdue reminders job', async () => {
      const sendOverdueRemindersSpy = jest.spyOn(schedulerService, 'sendOverdueReminders');
      const result = await controller.testOverdueReminders();

      expect(sendOverdueRemindersSpy).toHaveBeenCalled();
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('timestamp');
    });
  });
});
