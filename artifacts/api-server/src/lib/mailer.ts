import nodemailer from "nodemailer";

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  if (!transporter) {
    const host = process.env.SMTP_HOST || "smtp.gmail.com";
    const port = Number(process.env.SMTP_PORT || "587");
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!user || !pass) {
      throw new Error("SMTP_USER and SMTP_PASS environment variables are required for email sending");
    }

    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }
  return transporter;
}

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  const t = getTransporter();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

  await t.sendMail({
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
}
