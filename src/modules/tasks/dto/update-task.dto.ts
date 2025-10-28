import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from './create-task.dto';

export class UpdateTaskDto {
  @ApiProperty({
    example: 'Updated task title',
    description: 'Task title',
    required: false,
  })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({
    example: 'Updated task description',
    description: 'Task description',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    enum: TaskStatus,
    example: TaskStatus.IN_PROGRESS,
    description: 'Task status',
    required: false,
  })
  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @ApiProperty({
    example: '2025-11-01',
    description: 'Task due date (YYYY-MM-DD format)',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  due_date?: string;
}
