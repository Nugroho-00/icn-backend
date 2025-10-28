import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';

@Injectable()
export class CustomLoggerService implements NestLoggerService {
  private readonly isDevelopment = process.env.NODE_ENV !== 'production';

  log(message: string, context?: string) {
    if (this.isDevelopment) {
      const timestamp = new Date().toISOString();
      console.log(`[${timestamp}] LOG [${context || 'Application'}] ${message}`);
    }
  }

  error(message: string, trace?: string, context?: string) {
    // Errors always logged regardless of environment
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] ERROR [${context || 'Application'}] ${message}`);
    if (trace && this.isDevelopment) {
      console.error(`Stack trace: ${trace}`);
    }
  }

  warn(message: string, context?: string) {
    // Warnings always logged regardless of environment
    const timestamp = new Date().toISOString();
    console.warn(`[${timestamp}] WARN [${context || 'Application'}] ${message}`);
  }

  debug(message: string, context?: string) {
    if (this.isDevelopment) {
      const timestamp = new Date().toISOString();
      console.debug(`[${timestamp}] DEBUG [${context || 'Application'}] ${message}`);
    }
  }

  verbose(message: string, context?: string) {
    if (this.isDevelopment) {
      const timestamp = new Date().toISOString();
      console.log(`[${timestamp}] VERBOSE [${context || 'Application'}] ${message}`);
    }
  }

  logRequest(method: string, url: string, statusCode: number, duration: number) {
    if (this.isDevelopment) {
      this.log(`${method} ${url} - Status: ${statusCode} - Duration: ${duration}ms`, 'HTTP');
    }
  }

  logDatabaseQuery(query: string, duration: number) {
    if (this.isDevelopment) {
      this.debug(`Query executed in ${duration}ms: ${query}`, 'Database');
    }
  }

  logCronJob(jobName: string, status: 'started' | 'completed' | 'failed') {
    if (this.isDevelopment) {
      this.log(`Cron job ${jobName} ${status}`, 'Scheduler');
    }
  }

  logEmail(recipient: string, subject: string, status: 'sent' | 'failed') {
    if (this.isDevelopment) {
      this.log(`Email ${status}: ${subject} to ${recipient}`, 'EmailService');
    }
  }
}
