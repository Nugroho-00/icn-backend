import { Controller, Post, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { AiSuggestionDto } from './dto/ai-suggestion.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('ai')
@ApiBearerAuth('JWT-auth')
@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('suggestions')
  @HttpCode(HttpStatus.OK) // 200 (tidak membuat resource baru, hanya generate suggestion)
  @ApiOperation({
    summary: 'Get AI-powered task suggestions',
    description: 'Generate task breakdown suggestions using OpenAI based on project context',
  })
  @ApiResponse({
    status: 200,
    description: 'Task suggestions generated successfully',
    schema: {
      example: {
        suggestions: [
          {
            title: 'Setup database schema',
            description:
              'Design and implement PostgreSQL database schema with users and tasks tables',
            estimatedTime: '2-3 hours',
          },
          {
            title: 'Implement authentication',
            description: 'Create user registration and login endpoints with JWT',
            estimatedTime: '3-4 hours',
          },
          {
            title: 'Create CRUD endpoints',
            description:
              'Build REST API endpoints for task management (create, read, update, delete)',
            estimatedTime: '2-3 hours',
          },
        ],
        context: 'I need to build a REST API for a task management system',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 500, description: 'OpenAI API error' })
  async getTaskSuggestions(@Body() aiSuggestionDto: AiSuggestionDto) {
    return this.aiService.getTaskSuggestions(aiSuggestionDto);
  }
}
