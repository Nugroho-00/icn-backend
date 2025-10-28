import { Controller, Post, UseGuards } from '@nestjs/common';
import { SchedulerService } from './scheduler.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('scheduler')
@UseGuards(JwtAuthGuard)
export class SchedulerController {
  constructor(private schedulerService: SchedulerService) {}

  @Post('test-daily-summary')
  async testDailySummary() {
    await this.schedulerService.sendDailySummary();
    return {
      message: 'Daily summary job triggered successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Post('test-overdue-reminders')
  async testOverdueReminders() {
    await this.schedulerService.sendOverdueReminders();
    return {
      message: 'Overdue reminders job triggered successfully',
      timestamp: new Date().toISOString(),
    };
  }
}
