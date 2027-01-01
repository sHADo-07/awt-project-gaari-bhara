import { Injectable, Logger } from "@nestjs/common";
import * as nodemailer from "nodemailer";
import { env } from "@/config/app.config";
import { welcomeTemplate } from "@/mails/templates/welcome.template";

/**
 * With MAILER_HOST in .env (for example a Mailtrap sandbox) it sends real emails.
 * With MAILER_HOST empty, it only writes the email in the log, so the app works on every laptop.
 * A failed email is only logged. It never breaks a request.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger("Mail");

  private readonly transporter = env.MAILER_HOST
    ? nodemailer.createTransport({
        host: env.MAILER_HOST,
        port: env.MAILER_PORT,
        secure: env.MAILER_SECURE,
        auth: env.MAILER_USER ? { user: env.MAILER_USER, pass: env.MAILER_PASSWORD } : undefined,
      })
    : nodemailer.createTransport({ jsonTransport: true });

  async send(to: string, content: { subject: string; text: string }) {
    try {
      await this.transporter.sendMail({
        from: env.MAILER_FROM,
        to,
        subject: content.subject,
        text: content.text,
      });
      if (!env.MAILER_HOST) this.logger.log(`(no MAILER_HOST) email: ${content.subject}`);
      return true;
    } catch (error) {
      this.logger.error(
        `Could not send the email "${content.subject}": ${(error as Error).message}`,
      );
      return false;
    }
  }

  sendWelcome(to: string, fullName: string) {
    return this.send(to, welcomeTemplate(fullName));
  }
}
