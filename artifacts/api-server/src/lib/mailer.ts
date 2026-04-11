import nodemailer from "nodemailer";
import { logger } from "./logger";

function createTransporter(): nodemailer.Transporter {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new Error("SMTP_USER and SMTP_PASS environment variables are required for email sending");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

export function verifySmtpConfig(): void {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = process.env.SMTP_PORT || "587";

  if (!user || !pass) {
    logger.warn("SMTP not configured: SMTP_USER or SMTP_PASS is missing. Password reset emails will not work.");
    return;
  }

  const maskedPass = pass.substring(0, 4) + "****";
  logger.info({ smtpHost: host, smtpPort: port, smtpUser: user, smtpPass: maskedPass }, "SMTP configuration loaded");
}

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  const transporter = createTransporter();

  logger.info({ to, from }, "Attempting to send password reset email");

  try {
    const info = await transporter.sendMail({
      from: `"Cacaolog" <${from}>`,
      to,
      subject: "【Cacaolog】パスワードリセットのご案内",
      text: `Cacaologのパスワードリセットが依頼されました。\n\n以下のリンクから新しいパスワードを設定してください（30分間有効）：\n\n${resetUrl}\n\nこのメールに心当たりがない場合は、無視してください。`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #1a1310; color: #e8ddd4; border-radius: 16px;">
          <h1 style="color: #c87533; font-size: 24px; margin-bottom: 8px;">🍫 Cacaolog</h1>
          <p style="color: #a89585; margin-bottom: 24px;">パスワードリセットのご案内</p>
          <p>パスワードリセットが依頼されました。</p>
          <p>以下のボタンから新しいパスワードを設定してください。</p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${resetUrl}" style="display: inline-block; padding: 14px 32px; background: #c87533; color: #fff; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 16px;">パスワードを再設定する</a>
          </div>
          <p style="color: #a89585; font-size: 13px;">このリンクは30分間有効です。</p>
          <p style="color: #a89585; font-size: 13px;">心当たりがない場合は、このメールを無視してください。</p>
        </div>
      `,
    });

    logger.info({ messageId: info.messageId, response: info.response, to }, "Password reset email sent successfully");
  } catch (err) {
    logger.error({ err, to, smtpHost: process.env.SMTP_HOST || "smtp.gmail.com", smtpUser: process.env.SMTP_USER }, "Failed to send password reset email");
    throw err;
  } finally {
    transporter.close();
  }
}
