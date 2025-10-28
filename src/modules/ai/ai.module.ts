import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { AuthModule } from '../auth/auth.module';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [CommonModule, AuthModule],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
