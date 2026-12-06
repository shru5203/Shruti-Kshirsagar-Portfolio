import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../config/env.js";

interface ContactEmailPayload {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type EmailProvider = "resend" | "brevo" | "smtp" | "none";

export interface EmailSendResult {
  sent: boolean;
  provider: EmailProvider;
  skipped?: boolean;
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

function isResendConfigured(): boolean {
  return (
    Boolean(env.emailApi.resendApiKey) &&
    !env.emailApi.resendApiKey.includes("your-resend-api-key")
  );
}

function isBrevoConfigured(): boolean {
  return (
    Boolean(env.emailApi.brevoApiKey) &&
    !env.emailApi.brevoApiKey.includes("your-brevo-api-key")
  );
}

export function getEmailServiceStatus(): {
  configured: boolean;
  provider: EmailProvider;
  recipient: string;
} {
  let provider: EmailProvider = "none";
  if (isResendConfigured()) provider = "resend";
  else if (isBrevoConfigured()) provider = "brevo";
  else if (isSmtpConfigured()) provider = "smtp";

  return {
    configured: provider !== "none",
    provider,
    recipient: env.smtp.mailTo,
  };
}

function buildNotificationContent(payload: ContactEmailPayload) {
  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safeSubject = escapeHtml(payload.subject);
  const safeMessage = escapeHtml(payload.message).replace(/\n/g, "<br />");

  return {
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
  };
}

function buildAutoReplyContent(payload: ContactEmailPayload) {
  const safeName = escapeHtml(payload.name);
  const safeSubject = escapeHtml(payload.subject);

  return {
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
  };
}

async function sendViaResend(payload: ContactEmailPayload): Promise<boolean> {
  const notification = buildNotificationContent(payload);

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.emailApi.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.emailApi.resendFrom,
      to: [env.smtp.mailTo],
      reply_to: payload.email,
      subject: notification.subject,
      text: notification.text,
      html: notification.html,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Resend API error (${response.status}): ${errText}`);
  }

  return true;
}

async function sendViaBrevo(payload: ContactEmailPayload): Promise<boolean> {
  const notification = buildNotificationContent(payload);

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": env.emailApi.brevoApiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: "Shruti Portfolio",
        email: env.emailApi.brevoFrom,
      },
      to: [{ email: env.smtp.mailTo, name: "Shruti Kshirsagar" }],
      replyTo: { email: payload.email, name: payload.name },
      subject: notification.subject,
      textContent: notification.text,
      htmlContent: notification.html,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Brevo API error (${response.status}): ${errText}`);
  }

  return true;
}

function createSmtpTransporter(port: number, secure: boolean): Transporter {
  return nodemailer.createTransport({
    host: env.smtp.host,
    port,
    secure,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
}

async function sendViaSmtp(payload: ContactEmailPayload): Promise<boolean> {
  const notification = buildNotificationContent(payload);
  const autoReply = buildAutoReplyContent(payload);

  const mailOptions = {
    from: `"Shruti Portfolio" <${env.smtp.user}>`,
    to: env.smtp.mailTo,
    replyTo: `"${payload.name.replace(/"/g, "")}" <${payload.email}>`,
    subject: notification.subject,
    text: notification.text,
    html: notification.html,
  };

  let transporter = createSmtpTransporter(env.smtp.port, env.smtp.secure);

  try {
    await transporter.sendMail(mailOptions);
  } catch (primaryErr) {
    // If STARTTLS on port 587 fails/times out on Gmail, retry once via implicit TLS on port 465.
    const shouldRetrySsl =
      env.smtp.host.includes("gmail.com") && env.smtp.port !== 465;
    if (!shouldRetrySsl) {
      throw primaryErr;
    }
    transporter = createSmtpTransporter(465, true);
    await transporter.sendMail(mailOptions);
  }

  if (env.smtp.autoReply) {
    await transporter
      .sendMail({
        from: `"Shruti Kshirsagar" <${env.smtp.user}>`,
        to: payload.email,
        subject: autoReply.subject,
        text: autoReply.text,
        html: autoReply.html,
      })
      .catch((autoErr) => {
        console.warn("[emailService] Auto-reply failed:", autoErr);
      });
  }

  return true;
}

/**
 * Verifies configured email transport on server startup without crashing if unconfigured.
 */
export async function verifyEmailTransport(): Promise<void> {
  const status = getEmailServiceStatus();
  if (!status.configured) {
    console.warn(
      "[emailService] No email credentials configured (set RESEND_API_KEY, BREVO_API_KEY, or SMTP_USER + SMTP_PASS) — messages will save to MySQL without Gmail delivery."
    );
    return;
  }

  if (status.provider === "resend" || status.provider === "brevo") {
    console.log(
      `[emailService] HTTPS email delivery ready via ${status.provider.toUpperCase()} -> ${status.recipient}.`
    );
    return;
  }

  const transporter = createSmtpTransporter(env.smtp.port, env.smtp.secure);
  try {
    await transporter.verify();
    console.log(
      `[emailService] Nodemailer SMTP ready (${env.smtp.user} -> ${env.smtp.mailTo}).`
    );
  } catch (err) {
    console.error(
      "[emailService] SMTP verification failed (check SMTP_USER / SMTP_PASS, or use RESEND_API_KEY if cloud provider blocks SMTP ports):",
      err
    );
  }
}

/**
 * Sends a notification email to Shruti whenever a visitor submits the contact form.
 * Tries configured HTTPS APIs (Resend/Brevo) and Gmail SMTP cleanly so DB storage is never blocked.
 */
export async function sendContactNotification(
  payload: ContactEmailPayload
): Promise<EmailSendResult> {
  const attempts: Array<{
    name: EmailProvider;
    enabled: boolean;
    send: () => Promise<boolean>;
  }> = [
    {
      name: "resend",
      enabled: isResendConfigured(),
      send: () => sendViaResend(payload),
    },
    {
      name: "brevo",
      enabled: isBrevoConfigured(),
      send: () => sendViaBrevo(payload),
    },
    {
      name: "smtp",
      enabled: isSmtpConfigured(),
      send: () => sendViaSmtp(payload),
    },
  ];

  const activeAttempts = attempts.filter((a) => a.enabled);
  if (activeAttempts.length === 0) {
    console.warn(
      "[emailService] Email skipped: set RESEND_API_KEY (recommended for Railway) or SMTP_USER + SMTP_PASS."
    );
    return { sent: false, provider: "none", skipped: true };
  }

  for (const attempt of activeAttempts) {
    try {
      await attempt.send();
      return { sent: true, provider: attempt.name };
    } catch (err) {
      console.error(
        `[emailService] Provider ${attempt.name} failed to deliver inquiry #${payload.id}:`,
        err
      );
    }
  }

  return { sent: false, provider: activeAttempts[0].name };
}
