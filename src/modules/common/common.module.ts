import { Module, forwardRef } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { SupabaseService } from './supabase.service';
import { SchedulerService } from './scheduler.service';
import { SchedulerController } from './scheduler.controller';
import { EmailModule } from '../email/email.module';
import { TasksModule } from '../tasks/tasks.module';

@Module({
  imports: [ScheduleModule.forRoot(), forwardRef(() => EmailModule), forwardRef(() => TasksModule)],
  controllers: [SchedulerController],
  providers: [SupabaseService, SchedulerService],
  exports: [SupabaseService, SchedulerService],
})
export class CommonModule {}
