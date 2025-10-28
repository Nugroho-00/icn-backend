import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AiSuggestionDto {
  @ApiProperty({
    example: 'I need to build a REST API for a task management system',
    description: 'Project context or description to get AI-powered task suggestions',
  })
  @IsString()
  context!: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    example: 'Setup database schema, Create authentication module',
    description: 'Comma-separated list of existing tasks (optional)',
    required: false,
  })
  existingTasks?: string;
}
