import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { ConfigService } from '../config/config.service';
import { AiSuggestionDto } from './dto/ai-suggestion.dto';
import {
  AiServiceException,
  AiValidationException,
  AiApiException,
} from './exceptions/ai.exceptions';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private genAI: GoogleGenAI;
  private lastRequestTime = 0;
  private readonly MIN_REQUEST_INTERVAL = 4000;

  constructor(private configService: ConfigService) {
    try {
      if (!this.configService.geminiApiKey) {
        throw new AiServiceException('Gemini API key is not configured');
      }
      this.genAI = new GoogleGenAI({ apiKey: this.configService.geminiApiKey });
    } catch (error) {
      this.logger.error(`Failed to initialize AI service: ${error}`);
      throw new AiServiceException('Failed to initialize AI service');
    }
  }

  private async waitForRateLimit() {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;

    if (timeSinceLastRequest < this.MIN_REQUEST_INTERVAL) {
      const waitTime = this.MIN_REQUEST_INTERVAL - timeSinceLastRequest;
      this.logger.debug(`Rate limiting: waiting ${waitTime}ms before next request`);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }

    this.lastRequestTime = Date.now();
  }

  async getTaskSuggestions(aiSuggestionDto: AiSuggestionDto, maxRetries = 3) {
    // Rate limiting
    await this.waitForRateLimit();

    // Validate input
    if (!aiSuggestionDto.context || aiSuggestionDto.context.trim().length === 0) {
      throw new AiValidationException('Context is required and cannot be empty');
    }

    if (aiSuggestionDto.context.length > 2000) {
      throw new AiValidationException('Context must be less than 2000 characters');
    }

    const systemPrompt =
      'You are a helpful task management assistant. Provide practical task suggestions based on user context.';
    const userPrompt = this.buildPrompt(aiSuggestionDto);
    const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;

    // Retry logic with exponential backoff
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await this.genAI.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: fullPrompt,
        });

        if (!response || !response.text) {
          throw new Error('Empty response from AI service');
        }

        const suggestions = response.text;

        return {
          suggestions: this.cleanSuggestionText(suggestions),
          tasks: this.parseSuggestions(suggestions),
        };
      } catch (error) {
        if (error instanceof AiValidationException) {
          throw error;
        }

        const isLastAttempt = attempt === maxRetries - 1;
        const isOverloaded =
          error.message?.includes('overloaded') ||
          error.message?.includes('503') ||
          error.status === 'UNAVAILABLE';

        const isEmptyResponse = error.message?.includes('Empty response');

        // Log error
        this.logger.error(
          `Google Gemini API Error (attempt ${attempt + 1}/${maxRetries}): ${error.message || error}`,
        );

        // Check for specific API errors yang tidak perlu di-retry
        if (error.message?.includes('API key') || error.message?.includes('INVALID_ARGUMENT')) {
          throw new AiServiceException('Invalid API key configuration');
        }

        // Retry jika overloaded, empty response, atau network error
        if ((isOverloaded || isEmptyResponse) && !isLastAttempt) {
          const delay = Math.pow(2, attempt) * 1000;
          this.logger.warn(
            `Model ${isOverloaded ? 'overloaded' : 'returned empty response'}. Retrying in ${delay}ms... (attempt ${attempt + 2}/${maxRetries})`,
          );
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }

        // Error handling untuk attempt terakhir
        if (isLastAttempt) {
          if (isOverloaded) {
            throw new AiApiException(
              'AI service is currently overloaded. Please try again in a few moments.',
            );
          }

          if (isEmptyResponse) {
            throw new AiApiException(
              'AI service returned an empty response after multiple attempts.',
            );
          }
        }

        if (error.message?.includes('quota') || error.message?.includes('RESOURCE_EXHAUSTED')) {
          throw new AiApiException('AI service quota exceeded. Please try again later.');
        }

        if (error.message?.includes('timeout') || error.message?.includes('DEADLINE_EXCEEDED')) {
          throw new AiApiException('AI service request timeout');
        }

        throw new AiServiceException('Failed to get AI suggestions. Please try again.');
      }
    }

    // Fallback
    throw new AiServiceException('Failed to get AI suggestions after all retry attempts.');
  }

  private buildPrompt(aiSuggestionDto: AiSuggestionDto): string {
    let prompt = `Based on the following context, suggest 3 actionable tasks:\n\nContext: ${aiSuggestionDto.context}`;

    if (aiSuggestionDto.existingTasks) {
      prompt += `\n\nExisting tasks:\n${aiSuggestionDto.existingTasks}`;
      prompt += '\n\nPlease suggest tasks that complement or are related to the existing tasks.';
    }

    prompt +=
      '\n\nFormat your response as a numbered list of task suggestions with brief descriptions.';

    return prompt;
  }

  private parseSuggestions(suggestions: string): Array<{ title: string; description: string }> {
    const tasks: Array<{ title: string; description: string }> = [];
    const lines = suggestions.split('\n').filter((line) => line.trim());

    let currentTask: { title: string; description: string } | null = null;

    for (const line of lines) {
      const trimmedLine = line.trim();

      // Match numbered lines like "1. Task Title" or "1. **Task Title**"
      const match = trimmedLine.match(/^\d+\.\s*(.+)$/);

      if (match) {
        // Save previous task if exists
        if (currentTask) {
          tasks.push(currentTask);
        }

        // Extract and clean the content
        let content = match[1].trim();

        // Remove markdown bold (**text**)
        content = content.replace(/\*\*(.+?)\*\*/g, '$1');

        // Split by colon or dash to separate title and description
        const separatorMatch = content.match(/^(.+?)(?:\s*[-:]\s*)(.+)$/);

        if (separatorMatch) {
          currentTask = {
            title: this.cleanText(separatorMatch[1]),
            description: this.cleanText(separatorMatch[2]),
          };
        } else {
          currentTask = {
            title: this.cleanText(content),
            description: '',
          };
        }
      } else if (currentTask && trimmedLine && !trimmedLine.match(/^berikut|^based on|^context/i)) {
        // Append to description if it's a continuation line
        let additionalText = trimmedLine;

        // Remove markdown formatting
        additionalText = additionalText.replace(/\*\*(.+?)\*\*/g, '$1');
        additionalText = this.cleanText(additionalText);

        if (additionalText) {
          currentTask.description = currentTask.description
            ? `${currentTask.description} ${additionalText}`
            : additionalText;
        }
      }
    }

    // Add the last task
    if (currentTask) {
      tasks.push(currentTask);
    }

    return tasks;
  }

  private cleanSuggestionText(text: string): string {
    return text
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/~~(.+?)~~/g, '$1')
      .replace(/`(.+?)`/g, '$1')
      .replace(/\[(.+?)\]\(.+?\)/g, '$1')
      .replace(/^#{1,6}\s+/gm, '')
      .trim();
  }

  private cleanText(text: string): string {
    return text
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/~~(.+?)~~/g, '$1')
      .replace(/`(.+?)`/g, '$1')
      .replace(/\[(.+?)\]\(.+?\)/g, '$1')
      .replace(/^[#\s]+/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
}
