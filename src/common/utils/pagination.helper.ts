import { PaginationMeta, PaginatedResponse } from '../dto/pagination.dto';

export class PaginationHelper {
  /**
   * Calculate pagination metadata
   */
  static buildMeta(page: number, limit: number, total: number): PaginationMeta {
    const totalPages = Math.ceil(total / limit);

    return {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    };
  }

  /**
   * Build paginated response
   */
  static buildResponse<T>(
    data: T[],
    page: number,
    limit: number,
    total: number,
  ): PaginatedResponse<T> {
    return {
      data,
      meta: this.buildMeta(page, limit, total),
    };
  }

  /**
   * Calculate offset for database query
   */
  static calculateOffset(page: number, limit: number): number {
    return (page - 1) * limit;
  }

  /**
   * Validate and normalize pagination parameters
   */
  static normalizePagination(page?: number, limit?: number): { page: number; limit: number } {
    const normalizedPage = page && page > 0 ? page : 1;
    const normalizedLimit = limit && limit > 0 && limit <= 100 ? limit : 10;

    return {
      page: normalizedPage,
      limit: normalizedLimit,
    };
  }
}
