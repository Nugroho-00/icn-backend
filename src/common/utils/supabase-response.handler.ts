import {
  NotFoundException,
  InternalServerErrorException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { SupabaseResponse } from '../interfaces/supabase-response.interface';

/**
 * Enhanced Supabase Response Handler
 * Provides consistent error handling and response transformation for Supabase operations
 */
export class SupabaseResponseHandler {
  private static readonly logger = new Logger(SupabaseResponseHandler.name);
  private static readonly isDevelopment = process.env.NODE_ENV !== 'production';

  /**
   * Handle single record response from Supabase
   * Throws NotFoundException if data is null or error exists
   */
  static handleSingle<T>(
    response: SupabaseResponse<T>,
    notFoundMessage: string = 'Resource not found',
  ): T {
    // Handle Supabase errors
    if (response.error) {
      this.logError('Single record fetch error', response.error);
      throw this.mapSupabaseError(response.error, notFoundMessage);
    }

    // Handle missing data
    if (!response.data) {
      this.logError('Single record not found', { message: notFoundMessage });
      throw new NotFoundException(notFoundMessage);
    }

    return response.data;
  }

  /**
   * Handle array response from Supabase
   * Returns empty array if data is null, throws error if error exists
   */
  static handleArray<T>(response: SupabaseResponse<T[]>, errorMessage?: string): T[] {
    if (response.error) {
      this.logError('Array fetch error', response.error);
      throw new InternalServerErrorException(
        errorMessage || response.error.message || 'Failed to fetch records',
      );
    }

    return response.data || [];
  }

  /**
   * Handle array response with count (for pagination)
   */
  static handleArrayWithCount<T>(
    response: SupabaseResponse<T[]>,
    errorMessage?: string,
  ): {
    data: T[];
    count: number;
  } {
    if (response.error) {
      this.logError('Array with count fetch error', response.error);
      throw new InternalServerErrorException(
        errorMessage || response.error.message || 'Failed to fetch records with count',
      );
    }

    return {
      data: response.data || [],
      count: response.count || 0,
    };
  }

  /**
   * Handle mutation operations (insert, update)
   * Throws appropriate error if operation fails
   */
  static handleMutation<T>(
    response: SupabaseResponse<T>,
    notFoundMessage: string = 'Resource not found',
  ): T {
    if (response.error) {
      this.logError('Mutation error', response.error);

      // Check if it's a not found error (no rows affected)
      if (this.isNotFoundError(response.error)) {
        throw new NotFoundException(notFoundMessage);
      }

      // Check for unique constraint violation
      if (this.isUniqueViolation(response.error)) {
        throw new BadRequestException('Resource with this identifier already exists');
      }

      // Check for foreign key violation
      if (this.isForeignKeyViolation(response.error)) {
        throw new BadRequestException('Referenced resource does not exist');
      }

      throw new BadRequestException(response.error.message || 'Mutation operation failed');
    }

    if (!response.data) {
      this.logError('Mutation returned no data', { message: notFoundMessage });
      throw new NotFoundException(notFoundMessage);
    }

    return response.data;
  }

  /**
   * Handle delete operations
   * Throws NotFoundException if no rows were affected
   */
  static handleDelete(
    response: SupabaseResponse<any>,
    notFoundMessage: string = 'Resource not found',
  ): void {
    if (response.error) {
      this.logError('Delete error', response.error);

      if (this.isNotFoundError(response.error)) {
        throw new NotFoundException(notFoundMessage);
      }

      throw new BadRequestException(response.error.message || 'Delete operation failed');
    }

    // Some delete operations return null data, which is valid
    // Only throw if the error indicates no rows were affected
  }

  /**
   * Handle auth responses
   */
  static handleAuth<T>(response: { data: T; error: Error | null }, errorMessage?: string): T {
    if (response.error) {
      this.logError('Auth error', response.error);
      const errorObj = response.error as unknown as { message?: string };
      const message = errorMessage || errorObj.message || 'Authentication failed';
      throw new BadRequestException(message);
    }

    return response.data;
  }

  /**
   * Handle Supabase auth responses (specific for Supabase auth)
   */
  static handleSupabaseAuth<T>(response: { data: T; error: any }, errorMessage?: string): T {
    if (response.error) {
      this.logError('Supabase auth error', response.error);
      const message: string = errorMessage || response.error?.message || 'Authentication failed';
      throw new BadRequestException(message);
    }

    return response.data;
  }

  /**
   * Check if error is a "not found" error (PGRST116)
   */
  private static isNotFoundError(error: any): boolean {
    return error.code === 'PGRST116' || error.code === '22P02';
  }

  /**
   * Check if error is a unique constraint violation (23505)
   */
  private static isUniqueViolation(error: any): boolean {
    return error.code === '23505';
  }

  /**
   * Check if error is a foreign key violation (23503)
   */
  private static isForeignKeyViolation(error: any): boolean {
    return error.code === '23503';
  }

  /**
   * Map Supabase error to appropriate NestJS exception
   */
  private static mapSupabaseError(error: any, notFoundMessage?: string) {
    if (this.isNotFoundError(error)) {
      return new NotFoundException(notFoundMessage || 'Resource not found');
    }

    if (this.isUniqueViolation(error)) {
      return new BadRequestException('Resource with this identifier already exists');
    }

    if (this.isForeignKeyViolation(error)) {
      return new BadRequestException('Referenced resource does not exist');
    }

    return new BadRequestException(error.message || 'Database operation failed');
  }

  /**
   * Log error in development mode
   */
  private static logError(context: string, error: any): void {
    if (this.isDevelopment) {
      this.logger.error(`${context}: ${JSON.stringify(error)}`);
    }
  }
}
