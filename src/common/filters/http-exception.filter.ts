import { ExceptionFilter, Catch, ArgumentsHost, HttpException, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiErrorResponse } from '../interfaces/api-response.interface';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);
  private readonly isDevelopment = process.env.NODE_ENV !== 'production';

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    const exceptionResponse = exception.getResponse();
    const errorMessage =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : (exceptionResponse as { message?: string | string[] }).message || 'Internal server error';

    const errorResponse: ApiErrorResponse = {
      success: false,
      statusCode: status,
      message: errorMessage,
      error: exception.name,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    // Add stack trace in development only
    if (this.isDevelopment && status >= 500) {
      errorResponse.stack = exception.stack;
    }

    // Add additional details if available
    if (typeof exceptionResponse === 'object' && 'details' in exceptionResponse) {
      errorResponse.details = (exceptionResponse as any).details;
    }

    // Log error with details (only in development)
    if (this.isDevelopment) {
      this.logger.error(
        `${request.method} ${request.url} - Status: ${status} - Error: ${JSON.stringify(errorMessage)}`,
      );

      if (status >= 500) {
        this.logger.error(`Stack trace: ${exception.stack}`);
      }
    }

    response.status(status).json(errorResponse);
  }
}
