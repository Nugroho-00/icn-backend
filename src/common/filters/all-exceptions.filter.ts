import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiErrorResponse } from '../interfaces/api-response.interface';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);
  private readonly isDevelopment = process.env.NODE_ENV !== 'production';

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException ? exception.message : 'Internal server error';

    const errorResponse: ApiErrorResponse = {
      success: false,
      statusCode: status,
      message,
      error: exception instanceof Error ? exception.name : 'UnknownError',
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    // Add stack trace in development only
    if (this.isDevelopment && status >= 500 && exception instanceof Error) {
      errorResponse.stack = exception.stack;
    }

    // Log critical errors (only in development)
    if (this.isDevelopment && status >= 500) {
      this.logger.error(`Critical Error - ${request.method} ${request.url}`);
      if (exception instanceof Error) {
        this.logger.error(`Message: ${exception.message}`);
        this.logger.error(`Stack: ${exception.stack}`);
      }
    }

    response.status(status).json(errorResponse);
  }
}
