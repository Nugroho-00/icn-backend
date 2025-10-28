/**
 * Standard API Response Interfaces
 * These interfaces ensure consistent response structure across all endpoints
 */

/**
 * Success Response Structure
 */
export interface ApiSuccessResponse<T = any> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  meta?: ResponseMeta;
  timestamp: string;
  path: string;
}

/**
 * Error Response Structure
 */
export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  message: string | string[];
  error: string;
  details?: any;
  timestamp: string;
  path: string;
  stack?: string; // Only in development
}

/**
 * Pagination Metadata
 */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/**
 * Response Metadata (optional additional info)
 */
export interface ResponseMeta {
  pagination?: PaginationMeta;
  filters?: Record<string, any>;
  sorting?: {
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  };
  [key: string]: any;
}

/**
 * Paginated Data Response
 */
export interface PaginatedData<T> {
  items: T[];
  pagination: PaginationMeta;
}

/**
 * Type guard to check if response is successful
 */
export function isSuccessResponse<T>(
  response: ApiSuccessResponse<T> | ApiErrorResponse,
): response is ApiSuccessResponse<T> {
  return response.success === true;
}

/**
 * Type guard to check if response is an error
 */
export function isErrorResponse(
  response: ApiSuccessResponse<any> | ApiErrorResponse,
): response is ApiErrorResponse {
  return response.success === false;
}
