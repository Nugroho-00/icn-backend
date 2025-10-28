/* eslint-disable */
import { Test, TestingModule } from '@nestjs/testing';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

describe('AiController', () => {
  let controller: AiController;
  let service: jest.Mocked<AiService>;

  const mockRequest = {
    user: {
      id: 'user-123',
      email: 'test@test.com',
    },
  };

  beforeEach(async () => {
    const mockAiService = {
      getTaskSuggestions: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AiController],
      providers: [
        {
          provide: AiService,
          useValue: mockAiService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn().mockReturnValue(true) })
      .compile();

    controller = module.get<AiController>(AiController);
    service = module.get(AiService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getTaskSuggestions', () => {
    it('should return AI task suggestions', async () => {
      const suggestionDto = {
        context: 'Work',
      };

      const mockResponse = {
        suggestions: 'Here are some task suggestions...',
        tasks: [
          {
            title: 'Task 1',
            description: 'Description 1',
            priority: 'high',
          },
          {
            title: 'Task 2',
            description: 'Description 2',
            priority: 'medium',
          },
        ],
      };

      service.getTaskSuggestions.mockResolvedValue(mockResponse);

      const result = await controller.getTaskSuggestions(suggestionDto);

      expect(service.getTaskSuggestions).toHaveBeenCalledWith(suggestionDto);
      expect(result).toEqual(mockResponse);
    });

    it('should handle empty context', async () => {
      const suggestionDto = {
        context: '',
      };

      service.getTaskSuggestions.mockRejectedValue(
        new Error('Context is required and cannot be empty'),
      );

      await expect(controller.getTaskSuggestions(suggestionDto)).rejects.toThrow(
        'Context is required and cannot be empty',
      );
    });
  });
});
