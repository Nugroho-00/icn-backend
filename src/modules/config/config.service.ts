import { Injectable } from '@nestjs/common';

@Injectable()
export class ConfigService {
  get port(): number {
    return parseInt(process.env.PORT || '8800', 10);
  }

  get supabaseUrl(): string {
    return process.env.SUPABASE_URL || '';
  }

  get supabaseServiceKey(): string {
    return process.env.SUPABASE_SERVICE_KEY || '';
  }

  get geminiApiKey(): string {
    return process.env.GEMINI_API_KEY || '';
  }

  get smtpHost(): string {
    return process.env.SMTP_HOST || '';
  }

  get smtpPort(): number {
    return parseInt(process.env.SMTP_PORT || '587', 10);
  }

  get smtpUser(): string {
    return process.env.SMTP_USER || '';
  }

  get smtpPass(): string {
    return process.env.SMTP_PASS || '';
  }

  get useSmtp(): boolean {
    return process.env.USE_SMTP === 'true';
  }

  get brevoApiKey(): string {
    return process.env.BREVO_API_KEY || '';
  }

  get emailSender(): string {
    return process.env.EMAIL_SENDER || 'snugroho211@gmail.com';
  }

  get emailSenderName(): string {
    return process.env.EMAIL_SENDER_NAME || 'Task Board App';
  }

  get frontendUrl(): string {
    return process.env.FRONTEND_URL || 'http://localhost:3001';
  }
}
