import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';
import { getEnv } from '../../config/env.config';
import { welcomeEmailHtml, welcomeEmailText } from './templates/welcome';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private resend: Resend | null = null;

  constructor() {
    const env = getEnv();
    if (env.RESEND_API_KEY) {
      this.resend = new Resend(env.RESEND_API_KEY);
    } else {
      this.logger.warn('RESEND_API_KEY not set — emails will be logged only');
    }
  }

  async sendWelcomeEmail(to: string, name: string) {
    const env = getEnv();
    const loginUrl = `${env.WEB_URL}/dashboard`;

    const html = welcomeEmailHtml({ name, loginUrl });
    const text = welcomeEmailText({ name, loginUrl });

    return this.send({
      to,
      subject: `Welcome, ${name}!`,
      html,
      text,
    });
  }

  async send(options: { to: string; subject: string; html: string; text?: string }) {
    const env = getEnv();

    if (!this.resend) {
      this.logger.log(`[Mail] Would send to ${options.to}: ${options.subject}`);
      return { id: 'mock', message: 'Email logged (no API key)' };
    }

    try {
      const result = await this.resend.emails.send({
        from: env.EMAIL_FROM,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });

      this.logger.log(`Email sent to ${options.to}: ${result.data?.id}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}`, error);
      throw error;
    }
  }
}
