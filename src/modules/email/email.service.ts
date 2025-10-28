import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import axios from 'axios';
import { ConfigService } from '../config/config.service';
import { SupabaseService } from '../common/supabase.service';
import { Task } from '../tasks/tasks.service';
import { TemplateService } from './template.service';

interface BrevoEmailPayload {
  sender: { name: string; email: string };
  to: Array<{ email: string; name?: string }>;
  subject: string;
  htmlContent: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: any = null;
  private readonly smtpTimeout = 10000; // 10 seconds timeout

  constructor(
    private configService: ConfigService,
    private supabaseService: SupabaseService,
    private templateService: TemplateService,
  ) {
    if (this.configService.useSmtp) {
      this.transporter = nodemailer.createTransport({
        host: this.configService.smtpHost,
        port: this.configService.smtpPort,
        secure: false,
        connectionTimeout: this.smtpTimeout,
        greetingTimeout: this.smtpTimeout,
        socketTimeout: this.smtpTimeout,
        auth: {
          user: this.configService.smtpUser,
          pass: this.configService.smtpPass,
        },
      });
    }
  }

  async sendTaskCreatedNotification(email: string, task: Task): Promise<void> {
    const subject = 'New Task Created';

    const html = this.templateService.render('task-created', {
      title: task.title,
      description: task.description || 'No description',
      status: task.status,
      dueDate: task.due_date ? new Date(task.due_date).toLocaleDateString() : null,
      createdAt: new Date(task.created_at).toLocaleString(),
    });

    await this.sendEmail(email, subject, html, 'task_notification');
  }

  async sendDailySummary(
    email: string,
    summary: {
      newTasks: Task[];
      completedTasks: Task[];
      overdueTasks: Task[];
      total: number;
    },
  ): Promise<void> {
    const subject = 'Daily Task Summary';

    const html = this.templateService.render('daily-summary', {
      total: summary.total,
      newTasksCount: summary.newTasks.length,
      completedTasksCount: summary.completedTasks.length,
      overdueTasksCount: summary.overdueTasks.length,
      newTasks: summary.newTasks.map((t) => ({ title: t.title })),
      completedTasks: summary.completedTasks.map((t) => ({ title: t.title })),
      overdueTasks: summary.overdueTasks.map((t) => ({
        title: t.title,
        dueDate: new Date(t.due_date!).toLocaleDateString(),
      })),
    });

    await this.sendEmail(email, subject, html, 'daily_summary');
  }

  async sendOverdueReminder(email: string, overdueTasks: Task[]): Promise<void> {
    const subject = `Overdue Tasks Reminder - ${overdueTasks.length} Task${overdueTasks.length > 1 ? 's' : ''}`;

    const html = this.templateService.render('task-overdue', {
      overdueCount: overdueTasks.length,
      tasks: overdueTasks.map((task) => ({
        title: task.title,
        description: task.description || 'No description',
        status: task.status,
        dueDate: new Date(task.due_date!).toLocaleDateString(),
        daysOverdue: Math.floor(
          (Date.now() - new Date(task.due_date!).getTime()) / (1000 * 60 * 60 * 24),
        ),
      })),
    });

    await this.sendEmail(email, subject, html, 'task_notification');
  }

  private async sendEmail(
    to: string,
    subject: string,
    html: string,
    type: 'task_notification' | 'daily_summary',
  ): Promise<void> {
    let messageId: string | undefined;
    let errorMessage: string | undefined;

    if (this.transporter && this.configService.useSmtp) {
      try {
        const info: any = await this.transporter.sendMail({
          from: `"${this.configService.emailSenderName}" <${this.configService.emailSender}>`,
          to,
          subject,
          html,
        });

        messageId = info.messageId as string;
        this.logger.log(`Email sent via SMTP to ${to}, messageId: ${messageId}`);
        await this.logEmail(to, subject, type, 'sent', messageId);
      } catch (error) {
        // Check if it's a timeout or connection error
        const errorCode = (error as Error & { code?: string }).code;
        const isConnectionError = [
          'ETIMEDOUT',
          'ECONNREFUSED',
          'ENOTFOUND',
          'ESOCKET',
          'ECONNECTION',
        ].includes(errorCode || '');

        if (isConnectionError && this.configService.brevoApiKey) {
          this.logger.warn(
            `SMTP connection failed (${errorCode}), attempting fallback to Brevo API...`,
          );

          try {
            // Try Brevo API as fallback
            messageId = await this.sendViaBrevoApi(to, subject, html);
            await this.logEmail(to, subject, type, 'sent', messageId);
            return;
          } catch (apiError) {
            errorMessage = apiError instanceof Error ? apiError.message : 'Unknown error';
            this.logger.error(`Both SMTP and Brevo API failed: ${errorMessage}`);
            await this.logEmail(to, subject, type, 'failed', undefined, errorMessage);
            return;
          }
        }

        // For other errors or no fallback available
        errorMessage = error instanceof Error ? error.message : 'Unknown error';
        this.logger.error(`Failed to send email: ${errorMessage}`);
        await this.logEmail(to, subject, type, 'failed', undefined, errorMessage);
      }
    } else {
      // If no SMTP configured, try Brevo API directly
      if (this.configService.brevoApiKey) {
        try {
          messageId = await this.sendViaBrevoApi(to, subject, html);
          await this.logEmail(to, subject, type, 'sent', messageId);
          return;
        } catch (error) {
          errorMessage = error instanceof Error ? error.message : 'Unknown error';
          this.logger.error(`Failed to send via Brevo API: ${errorMessage}`);
          await this.logEmail(to, subject, type, 'failed', undefined, errorMessage);
          return;
        }
      }

      // Mock mode - just log to database
      this.logger.log(`[EMAIL MOCK] To: ${to}, Subject: ${subject}`);
      await this.logEmail(to, subject, type, 'sent', 'mock-message-id');
    }
  }

  /**
   * Send email via Brevo HTTPS API as fallback when SMTP fails
   */
  private async sendViaBrevoApi(to: string, subject: string, html: string): Promise<string> {
    const apiKey = this.configService.brevoApiKey;

    if (!apiKey) {
      throw new Error('Brevo API key not configured for fallback');
    }

    const payload: BrevoEmailPayload = {
      sender: {
        name: this.configService.emailSenderName,
        email: this.configService.emailSender,
      },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    };

    try {
      const response = await axios.post<{ messageId: string }>(
        'https://api.brevo.com/v3/smtp/email',
        payload,
        {
          headers: {
            accept: 'application/json',
            'api-key': apiKey,
            'content-type': 'application/json',
          },
        },
      );

      this.logger.log(`Email sent via Brevo API to ${to}, messageId: ${response.data.messageId}`);
      return response.data.messageId;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorText = error.response?.data || error.message;
        throw new Error(`Brevo API error (${error.response?.status || 'unknown'}): ${errorText}`);
      }
      throw error;
    }
  }

  private async logEmail(
    recipient: string,
    subject: string,
    type: 'task_notification' | 'daily_summary',
    status: 'sent' | 'failed',
    messageId?: string,
    errorMessage?: string,
  ): Promise<void> {
    try {
      await this.supabaseService.from('email_logs').insert({
        recipient,
        subject,
        type,
        status,
        message_id: messageId,
        error_message: errorMessage,
      });
    } catch (error) {
      console.error('Failed to log email:', error);
    }
  }
}
