import { HttpException, HttpStatus } from '@nestjs/common';

export class TaskNotFoundException extends HttpException {
  constructor(taskId?: string) {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        message: taskId ? `Task with ID '${taskId}' not found` : 'Task not found',
        error: 'TaskNotFoundException',
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class TaskValidationException extends HttpException {
  constructor(message: string) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        message,
        error: 'TaskValidationException',
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class TaskAccessDeniedException extends HttpException {
  constructor(taskId?: string) {
    super(
      {
        statusCode: HttpStatus.FORBIDDEN,
        message: taskId
          ? `You don't have permission to access task '${taskId}'`
          : "You don't have permission to access this task",
        error: 'TaskAccessDeniedException',
      },
      HttpStatus.FORBIDDEN,
    );
  }
}

export class TaskCreationException extends HttpException {
  constructor(message?: string) {
    super(
      {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: message || 'Failed to create task',
        error: 'TaskCreationException',
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}

export class TaskUpdateException extends HttpException {
  constructor(message?: string) {
    super(
      {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: message || 'Failed to update task',
        error: 'TaskUpdateException',
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}

export class TaskDeleteException extends HttpException {
  constructor(message?: string) {
    super(
      {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: message || 'Failed to delete task',
        error: 'TaskDeleteException',
      },
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
