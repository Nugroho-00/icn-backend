import { HttpException, HttpStatus } from '@nestjs/common';

export class UserNotFoundException extends HttpException {
  constructor(userId?: string) {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        message: userId ? `User with ID '${userId}' not found` : 'User not found',
        error: 'UserNotFoundException',
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class InvalidCredentialsException extends HttpException {
  constructor() {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Invalid email or password',
        error: 'InvalidCredentialsException',
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class EmailAlreadyExistsException extends HttpException {
  constructor(email?: string) {
    super(
      {
        statusCode: HttpStatus.CONFLICT,
        message: email ? `Email '${email}' is already registered` : 'Email is already registered',
        error: 'EmailAlreadyExistsException',
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class RegistrationFailedException extends HttpException {
  constructor(message?: string) {
    super(
      {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: message || 'Failed to register user',
        error: 'RegistrationFailedException',
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}

export class AuthenticationFailedException extends HttpException {
  constructor(message?: string) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        message: message || 'Authentication failed',
        error: 'AuthenticationFailedException',
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class TokenExpiredException extends HttpException {
  constructor() {
    super(
      {
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Authentication token has expired',
        error: 'TokenExpiredException',
      },
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class InvalidTokenException extends HttpException {
  constructor() {
    super(
      {
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid authentication token',
        error: 'InvalidTokenException',
      },
      HttpStatus.UNAUTHORIZED,
    );
  }
}
