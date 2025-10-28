import {
  ApiSuccessResponse,
  PaginationMeta,
  ResponseMeta,
} from '../interfaces/api-response.interface';

/**
 * Helper class to build standardized API responses
 */
export class ResponseHelper {
  /**
   * Build a standard success response
   */
  static success<T>(
    data: T,
    message?: string,
    meta?: ResponseMeta,
  ): Omit<ApiSuccessResponse<T>, 'statusCode' | 'timestamp' | 'path'> {
    const response: Omit<ApiSuccessResponse<T>, 'statusCode' | 'timestamp' | 'path'> = {
      success: true,
      message: message || 'Request processed successfully',
      data,
    };

    if (meta && Object.keys(meta).length > 0) {
      response.meta = meta;
    }

    return response;
  }

  /**
   * Build a paginated success response
   */
  static paginated<T>(
    items: T[],
    page: number,
    limit: number,
    total: number,
    message?: string,
    additionalMeta?: Omit<ResponseMeta, 'pagination'>,
  ): Omit<ApiSuccessResponse<T[]>, 'statusCode' | 'timestamp' | 'path'> {
    const totalPages = Math.ceil(total / limit);

    const paginationMeta: PaginationMeta = {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    };

    const meta: ResponseMeta = {
      pagination: paginationMeta,
      ...additionalMeta,
    };

    return {
      success: true,
      message: message || 'Data retrieved successfully',
      data: items,
      meta,
    };
  }

  /**
   * Build a response for create operations
   */
  static created<T>(
    data: T,
    message?: string,
  ): Omit<ApiSuccessResponse<T>, 'statusCode' | 'timestamp' | 'path'> {
    return this.success(data, message || 'Resource created successfully');
  }

  /**
   * Build a response for update operations
   */
  static updated<T>(
    data: T,
    message?: string,
  ): Omit<ApiSuccessResponse<T>, 'statusCode' | 'timestamp' | 'path'> {
    return this.success(data, message || 'Resource updated successfully');
  }

  /**
   * Build a response for delete operations
   */
  static deleted(
    message?: string,
  ): Omit<ApiSuccessResponse<null>, 'statusCode' | 'timestamp' | 'path'> {
    return this.success(null, message || 'Resource deleted successfully');
  }

  /**
   * Build a response with custom message
   */
  static message(
    message: string,
    data?: any,
  ): Omit<ApiSuccessResponse<any>, 'statusCode' | 'timestamp' | 'path'> {
    return this.success(data || null, message);
  }
}
