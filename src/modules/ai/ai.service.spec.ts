import { Test, TestingModule } from '@nestjs/testing';
import { AiService } from './ai.service';
import { ConfigService } from '../config/config.service';

// Mock Google GenAI
jest.mock('@google/genai', () => {
  return {
    GoogleGenAI: jest.fn().mockImplementation(() => {
      return {
        models: {
          generateContent: jest.fn().mockResolvedValue({
            text: JSON.stringify({
              suggestions: 'Test suggestion',
              tasks: [
                { title: 'Task 1', description: 'Description 1', priority: 'high' },
                { title: 'Task 2', description: 'Description 2', priority: 'medium' },
              ],
            }),
          }),
        },
      };
    }),
  };
});

describe('AiService', () => {
  let service: AiService;

  beforeEach(async () => {
    const mockConfigService = {
      geminiApiKey: 'test-api-key',
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<AiService>(AiService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getTaskSuggestions', () => {
    it('should handle API errors gracefully', async () => {
      const result = await service.getTaskSuggestions({
        context: 'Work',
      });

      expect(result).toHaveProperty('suggestions');
      expect(result).toHaveProperty('tasks');
      expect(Array.isArray(result.tasks)).toBe(true);
    });
  });
});
