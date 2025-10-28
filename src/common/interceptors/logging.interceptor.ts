import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);
  private readonly isDevelopment = process.env.NODE_ENV !== 'production';

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const now = Date.now();

    if (this.isDevelopment) {
      this.logger.log(`Start processing ${method} ${url}`);
    }

    return next.handle().pipe(
      tap({
        next: () => {
          if (this.isDevelopment) {
            const duration = Date.now() - now;
            this.logger.log(`Completed ${method} ${url} in ${duration}ms`);
          }
        },
        error: (error: Error) => {
          if (this.isDevelopment) {
            const duration = Date.now() - now;
            this.logger.error(`Failed ${method} ${url} in ${duration}ms - Error: ${error.message}`);
          }
        },
      }),
    );
  }
}
