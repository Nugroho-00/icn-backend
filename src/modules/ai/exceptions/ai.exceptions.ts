import { HttpException, HttpStatus } from '@nestjs/common';

export class AiServiceException extends HttpException {
  constructor(message?: string) {
    super(
      {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: message || 'AI service error occurred',
        error: 'AiServiceException',
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}

export class AiValidationException extends HttpException {
  constructor(message: string) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        message,
        error: 'AiValidationException',
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class AiApiException extends HttpException {
  constructor(message?: string) {
    super(
      {
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        message: message || 'Failed to communicate with AI service',
        error: 'AiApiException',
      },
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }
}
