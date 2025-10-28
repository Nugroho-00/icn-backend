import { HttpException, HttpStatus } from '@nestjs/common';

export class DatabaseException extends HttpException {
  constructor(message?: string) {
    super(
      {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: message || 'Database operation failed',
        error: 'DatabaseException',
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}

export class InvalidFilterException extends HttpException {
  constructor(message: string) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        message,
        error: 'InvalidFilterException',
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class InvalidSortException extends HttpException {
  constructor(message: string) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        message,
        error: 'InvalidSortException',
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class InvalidPaginationException extends HttpException {
  constructor(message: string) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        message,
        error: 'InvalidPaginationException',
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class ResourceNotFoundException extends HttpException {
  constructor(resource: string, identifier?: string) {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        message: identifier
          ? `${resource} with identifier '${identifier}' not found`
          : `${resource} not found`,
        error: 'ResourceNotFoundException',
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
