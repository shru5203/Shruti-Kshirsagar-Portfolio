import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../config/env.js";

interface ContactEmailPayload {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isSmtpConfigured(): boolean {
  if (!env.smtp.user || !env.smtp.pass) return false;
  if (env.smtp.pass.includes("your-16-char")) return false;
  return true;
}

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!isSmtpConfigured()) {
    return null;
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }

  return cachedTransporter;
}

/**
 * Verifies SMTP connectivity on server startup without crashing if unconfigured.
 */
export async function verifyEmailTransport(): Promise<void> {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn(
      "[emailService] SMTP_PASS not set in backend/.env — messages will save to MySQL without sending emails."
    );
    return;
  }

  try {
    await transporter.verify();
    console.log(`[emailService] Nodemailer SMTP ready (${env.smtp.user} -> ${env.smtp.mailTo}).`);
  } catch (err) {
    console.error("[emailService] SMTP verification failed (check SMTP_USER / SMTP_PASS):", err);
  }
}

/**
 * Sends a real email notification to Shruti (and optional confirmation receipt to the sender)
 * whenever a visitor submits the contact form. Fails gracefully so DB storage is never blocked.
 */
export async function sendContactNotification(
  payload: ContactEmailPayload
): Promise<{ sent: boolean; skipped?: boolean }> {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn(
      "[emailService] SMTP_USER / SMTP_PASS not set in backend/.env; skipped email notification."
    );
    return { sent: false, skipped: true };
  }

  try {
    const safeName = escapeHtml(payload.name);
    const safeEmail = escapeHtml(payload.email);
    const safeSubject = escapeHtml(payload.subject);
    const safeMessage = escapeHtml(payload.message).replace(/\n/g, "<br />");

    // 1. Primary notification email to Shruti with Reply-To set to visitor
    await transporter.sendMail({
      from: `"Shruti Portfolio" <${env.smtp.user}>`,
      to: env.smtp.mailTo,
      replyTo: `"${payload.name.replace(/"/g, "")}" <${payload.email}>`,
      subject: `[Portfolio Contact] ${payload.subject}`,
      text: [
        `New portfolio contact message (#${payload.id})`,
        ``,
        `From: ${payload.name} <${payload.email}>`,
        `Subject: ${payload.subject}`,
        ``,
        `Message:`,
        payload.message,
      ].join("\n"),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #161124; color: #F5F1FC; border-radius: 14px; border: 1px solid rgba(205,184,255,0.25);">
          <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #CDB8FF;">
            New Portfolio Inquiry #${payload.id}
          </p>
          <h2 style="margin: 0 0 18px; font-size: 20px; color: #F5F1FC;">
            ${safeSubject}
          </h2>
          <p style="margin: 0 0 6px; font-size: 14px; color: #F5F1FC;">
            <strong>From:</strong> ${safeName} (<a href="mailto:${safeEmail}" style="color: #CDB8FF;">${safeEmail}</a>)
          </p>
          <div style="margin-top: 18px; padding: 16px; background: #221B33; border-radius: 10px; border: 1px solid rgba(205,184,255,0.16); font-size: 14px; line-height: 1.6; color: #F5F1FC;">
            ${safeMessage}
          </div>
          <p style="margin: 18px 0 0; font-size: 12px; color: rgba(245,241,252,0.6);">
            Tip: Hit Reply directly in your email client to respond to ${safeName}.
          </p>
        </div>
      `,
    });

    // 2. Optional confirmation receipt to visitor (best-effort)
    if (env.smtp.autoReply) {
      transporter
        .sendMail({
          from: `"Shruti Kshirsagar" <${env.smtp.user}>`,
          to: payload.email,
          subject: `Thanks for reaching out — ${payload.subject}`,
          text: [
            `Hi ${payload.name},`,
            ``,
            `Thank you for contacting me through my portfolio. I have received your message regarding "${payload.subject}" and will reply soon.`,
            ``,
            `Best regards,`,
            `Shruti Kshirsagar`,
          ].join("\n"),
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #161124; color: #F5F1FC; border-radius: 14px; border: 1px solid rgba(205,184,255,0.25);">
              <p style="margin: 0 0 10px; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #CDB8FF;">
                Message Received
              </p>
              <p style="margin: 0 0 14px; font-size: 15px; color: #F5F1FC;">
                Hi ${safeName},
              </p>
              <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: rgba(245,241,252,0.85);">
                Thank you for getting in touch through my portfolio. I have received your message regarding <strong>${safeSubject}</strong> and will get back to you soon.
              </p>
              <p style="margin: 18px 0 0; font-size: 13px; color: #CDB8FF;">
                — Shruti Kshirsagar
              </p>
            </div>
          `,
        })
        .catch((autoErr) => {
          console.warn("[emailService] Auto-reply failed:", autoErr);
        });
    }

    return { sent: true };
  } catch (err) {
    console.error("[emailService] Failed to send contact email:", err);
    return { sent: false };
  }
}
