import { Module, forwardRef } from '@nestjs/common';
import { EmailService } from './email.service';
import { TemplateService } from './template.service';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [forwardRef(() => CommonModule)],
  providers: [EmailService, TemplateService],
  exports: [EmailService],
})
export class EmailModule {}
