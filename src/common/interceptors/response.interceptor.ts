import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { Request, Response } from 'express';
import { ApiSuccessResponse } from '../interfaces/api-response.interface';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiSuccessResponse<T>> {
  private readonly logger = new Logger(ResponseInterceptor.name);
  private readonly isDevelopment = process.env.NODE_ENV !== 'production';

  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiSuccessResponse<T>> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    const { method, url, body, params, query } = request;
    const userAgent = request.get('user-agent') || '';
    const ip = request.ip;

    const now = Date.now();

    // Log incoming request only in development
    if (this.isDevelopment) {
      this.logger.log(`Incoming ${method} ${url} - IP: ${ip} - User-Agent: ${userAgent}`);
      if (body && Object.keys(body).length > 0) {
        this.logger.debug(`Request Body: ${JSON.stringify(body)}`);
      }
      if (Object.keys(params as object).length > 0) {
        this.logger.debug(`Request Params: ${JSON.stringify(params)}`);
      }
      if (Object.keys(query as object).length > 0) {
        this.logger.debug(`Request Query: ${JSON.stringify(query)}`);
      }
    }

    return next.handle().pipe(
      map((data) => {
        // Extract meta information if data is paginated
        const meta = this.extractMeta(data, query);

        // Build standardized success response
        const successResponse: ApiSuccessResponse<T> = {
          success: true,
          statusCode: response.statusCode,
          message: this.getSuccessMessage(method, data),
          data: this.extractData(data),
          timestamp: new Date().toISOString(),
          path: url,
        };

        // Add meta only if it exists
        if (meta && Object.keys(meta).length > 0) {
          successResponse.meta = meta;
        }

        return successResponse;
      }),
      tap(() => {
        if (this.isDevelopment) {
          const duration = Date.now() - now;
          this.logger.log(
            `Response ${method} ${url} - Status: ${response.statusCode} - Duration: ${duration}ms`,
          );
        }
      }),
    );
  }

  /**
   * Extract data from response, handling paginated responses
   */
  private extractData(data: any): any {
    // If data has 'data' and 'pagination' properties, it's a paginated response
    if (data && typeof data === 'object' && 'data' in data && 'pagination' in data) {
      return data.data;
    }

    // If data has 'items' and 'pagination' properties
    if (data && typeof data === 'object' && 'items' in data && 'pagination' in data) {
      return data.items;
    }

    return data;
  }

  /**
   * Extract metadata from response (pagination, filters, etc.)
   */
  private extractMeta(data: any, query: any): any {
    const meta: any = {};

    // Extract pagination metadata
    if (data && typeof data === 'object') {
      if ('pagination' in data) {
        meta.pagination = data.pagination;
      }

      // Extract filters from query params
      const filters: Record<string, any> = {};
      if (query) {
        const filterKeys = ['status', 'search', 'dueDateFrom', 'dueDateTo'];
        filterKeys.forEach((key) => {
          if (query[key]) {
            filters[key] = query[key];
          }
        });
        if (Object.keys(filters).length > 0) {
          meta.filters = filters;
        }
      }

      // Extract sorting info
      if (query?.sortBy || query?.sortOrder) {
        meta.sorting = {
          sortBy: query.sortBy || 'created_at',
          sortOrder: query.sortOrder || 'desc',
        };
      }
    }

    return meta;
  }

  /**
   * Get success message based on HTTP method and response data
   */
  private getSuccessMessage(method: string, data: any): string {
    // Custom message from data
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
      return String(data.message);
    }

    // Default messages based on HTTP method
    const messages: Record<string, string> = {
      GET: 'Data retrieved successfully',
      POST: 'Resource created successfully',
      PATCH: 'Resource updated successfully',
      PUT: 'Resource updated successfully',
      DELETE: 'Resource deleted successfully',
    };

    return messages[method] || 'Request processed successfully';
  }
}
