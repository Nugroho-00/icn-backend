import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SupabaseService } from '../common/supabase.service';
import { EmailService } from '../email/email.service';
import { TasksService } from '../tasks/tasks.service';
import { DatabaseException } from '../../common/exceptions/common.exceptions';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    private supabaseService: SupabaseService,
    private emailService: EmailService,
    private tasksService: TasksService,
  ) {}

  // Run every day at 8:00 PM (20:00)
  @Cron(CronExpression.EVERY_DAY_AT_8PM)
  async sendDailySummary() {
    this.logger.log('Starting daily summary email job...');

    try {
      // Get all users
      const result = await this.supabaseService.from('users').select('id, email');

      if (result.error) {
        this.logger.error(`Failed to fetch users: ${result.error.message}`);
        throw new DatabaseException('Failed to retrieve users for daily summary');
      }

      if (!result.data || result.data.length === 0) {
        this.logger.log('No users found');
        return;
      }

      let successCount = 0;
      let failCount = 0;

      for (const user of result.data) {
        if (!user.email) {
          this.logger.warn(`User ${user.id} has no email address`);
          continue;
        }

        try {
          // Get task summary for user (without pagination for email)
          const summary = await this.tasksService.getTasksSummary(user.id as string);

          // Transform paginated response to simple array for email
          const emailSummary = {
            newTasks: summary.newTasks.data,
            completedTasks: summary.completedTasks.data,
            overdueTasks: summary.overdueTasks.data,
            total: summary.total,
          };

          // Send email
          await this.emailService.sendDailySummary(user.email as string, emailSummary);

          this.logger.log(`Daily summary sent to ${user.email}`);
          successCount++;
        } catch (error) {
          this.logger.error(`Failed to send summary to ${user.email}: ${error}`);
          failCount++;
        }
      }

      this.logger.log(
        `Daily summary job completed. Success: ${successCount}, Failed: ${failCount}`,
      );
    } catch (error) {
      if (error instanceof DatabaseException) {
        this.logger.error(`Database error in daily summary job: ${error.message}`);
      } else {
        this.logger.error(`Daily summary job failed: ${error}`);
      }
    }
  }

  // Optional: Send reminder for overdue tasks every morning at 9 AM
  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  async sendOverdueReminders() {
    this.logger.log('Starting overdue task reminders job...');

    try {
      const result = await this.supabaseService.from('users').select('id, email');

      if (result.error) {
        this.logger.error(`Failed to fetch users: ${result.error.message}`);
        throw new DatabaseException('Failed to retrieve users for overdue reminders');
      }

      if (!result.data || result.data.length === 0) {
        this.logger.log('No users found');
        return;
      }

      let overdueCount = 0;

      for (const user of result.data) {
        if (!user.email) {
          this.logger.warn(`User ${user.id} has no email address`);
          continue;
        }

        try {
          const summary = await this.tasksService.getTasksSummary(user.id as string);

          if (summary.overdueTasks.data.length > 0) {
            this.logger.log(
              `Found ${summary.overdueTasks.data.length} overdue tasks for ${user.email}`,
            );
            overdueCount += summary.overdueTasks.data.length;

            // Send overdue reminder email
            await this.emailService.sendOverdueReminder(
              user.email as string,
              summary.overdueTasks.data,
            );
            this.logger.log(`Overdue reminder sent to ${user.email}`);
          }
        } catch (error) {
          this.logger.error(`Failed to check overdue tasks for ${user.email}: ${error}`);
        }
      }

      this.logger.log(`Overdue reminders job completed. Total overdue tasks: ${overdueCount}`);
    } catch (error) {
      if (error instanceof DatabaseException) {
        this.logger.error(`Database error in overdue reminders job: ${error.message}`);
      } else {
        this.logger.error(`Overdue reminders job failed: ${error}`);
      }
    }
  }
}
