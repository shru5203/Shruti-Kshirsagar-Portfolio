import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function getBackendBaseUrl(): string {
  const fallback =
    process.env.NODE_ENV === "production"
      ? "https://shruti-kshirsagar-portfolio-production.up.railway.app/api"
      : "http://127.0.0.1:5000/api";

  const raw = (
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    fallback
  )
    .trim()
    .replace(/\/+$/, "");

  return raw.endsWith("/api") ? raw : `${raw}/api`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendFallbackNotificationFromVercel(payload: {
  id?: number;
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}): Promise<boolean> {
  if (!payload.name || !payload.email || !payload.subject || !payload.message) {
    return false;
  }

  const mailTo = (
    process.env.MAIL_TO ||
    process.env.SMTP_USER ||
    "shrutikshirsagar05@gmail.com"
  ).trim();
  const resendKey = (process.env.RESEND_API_KEY || "").trim();
  const brevoKey = (process.env.BREVO_API_KEY || "").trim();
  if (!resendKey && !brevoKey) {
    return false;
  }

  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safeSubject = escapeHtml(payload.subject);
  const safeMessage = escapeHtml(payload.message).replace(/\n/g, "<br />");
  const subject = `[Portfolio Contact] ${payload.subject}`;
  const text = [
    `New portfolio contact message${payload.id ? ` (#${payload.id})` : ""}`,
    ``,
    `From: ${payload.name} <${payload.email}>`,
    `Subject: ${payload.subject}`,
    ``,
    `Message:`,
    payload.message,
  ].join("\n");
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #161124; color: #F5F1FC; border-radius: 14px; border: 1px solid rgba(205,184,255,0.25);">
      <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #CDB8FF;">
        New Portfolio Inquiry${payload.id ? ` #${payload.id}` : ""}
      </p>
      <h2 style="margin: 0 0 18px; font-size: 20px; color: #F5F1FC;">${safeSubject}</h2>
      <p style="margin: 0 0 6px; font-size: 14px; color: #F5F1FC;">
        <strong>From:</strong> ${safeName} (<a href="mailto:${safeEmail}" style="color: #CDB8FF;">${safeEmail}</a>)
      </p>
      <div style="margin-top: 18px; padding: 16px; background: #221B33; border-radius: 10px; border: 1px solid rgba(205,184,255,0.16); font-size: 14px; line-height: 1.6; color: #F5F1FC;">
        ${safeMessage}
      </div>
    </div>
  `;

  if (resendKey && !resendKey.includes("your-resend-api-key")) {
    try {
      const resendFrom = (
        process.env.RESEND_FROM || "Shruti Portfolio <onboarding@resend.dev>"
      ).trim();
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [mailTo],
          reply_to: payload.email,
          subject,
          text,
          html,
        }),
      });
      if (res.ok) return true;
    } catch (err) {
      console.error("[api proxy] Vercel Resend fallback failed:", err);
    }
  }

  if (brevoKey && !brevoKey.includes("your-brevo-api-key")) {
    try {
      const brevoFrom = (process.env.BREVO_FROM || mailTo).trim();
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender: { name: "Shruti Portfolio", email: brevoFrom },
          to: [{ email: mailTo, name: "Shruti Kshirsagar" }],
          replyTo: { email: payload.email, name: payload.name },
          subject,
          textContent: text,
          htmlContent: html,
        }),
      });
      if (res.ok) return true;
    } catch (err) {
      console.error("[api proxy] Vercel Brevo fallback failed:", err);
    }
  }

  return false;
}

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params;
  const subPath = path.join("/");
  const targetUrl = `${getBackendBaseUrl()}/${subPath}${req.nextUrl.search}`;

  // Forward auth/content headers server-to-server while intentionally omitting
  // browser `origin`/`referer` so upstream CORS checks never reject Vercel domains.
  const forwardHeaders = new Headers();
  for (const name of ["content-type", "authorization", "cookie", "accept"]) {
    const val = req.headers.get(name);
    if (val) forwardHeaders.set(name, val);
  }
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    forwardHeaders.set("x-forwarded-for", forwardedFor);
  }

  const hasBody = !["GET", "HEAD"].includes(req.method.toUpperCase());
  const rawBody = hasBody ? await req.text() : undefined;

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl, {
      method: req.method,
      headers: forwardHeaders,
      body: hasBody && rawBody && rawBody.length > 0 ? rawBody : undefined,
      cache: "no-store",
    });
  } catch (err) {
    console.error(`[api proxy] Upstream error calling ${targetUrl}:`, err);
    return NextResponse.json(
      { error: "Unable to reach backend service right now." },
      { status: 502 }
    );
  }

  const responseHeaders = new Headers();
  const contentType = upstream.headers.get("content-type");
  if (contentType) responseHeaders.set("content-type", contentType);

  const setCookies = upstream.headers.getSetCookie?.() ?? [];
  if (setCookies.length > 0) {
    for (const cookie of setCookies) {
      responseHeaders.append("set-cookie", cookie);
    }
  } else {
    const singleCookie = upstream.headers.get("set-cookie");
    if (singleCookie) responseHeaders.set("set-cookie", singleCookie);
  }

  if (upstream.status === 204 || upstream.status === 304) {
    return new NextResponse(null, {
      status: upstream.status,
      headers: responseHeaders,
    });
  }

  // If POST /api/contact succeeded in saving to MySQL on Railway but email wasn't sent yet,
  // allow Vercel-configured HTTPS email keys (RESEND_API_KEY / BREVO_API_KEY) to deliver it.
  if (
    subPath === "contact" &&
    req.method.toUpperCase() === "POST" &&
    upstream.ok &&
    rawBody
  ) {
    try {
      const upstreamData = (await upstream.json()) as {
        message?: string;
        id?: number;
        emailSent?: boolean;
        emailProvider?: string;
      };
      const contactInput = JSON.parse(rawBody) as {
        name?: string;
        email?: string;
        subject?: string;
        message?: string;
        website?: string;
      };

      if (
        upstreamData.emailSent !== true &&
        !(contactInput.website && contactInput.website.trim().length > 0)
      ) {
        const sent = await sendFallbackNotificationFromVercel({
          id: upstreamData.id,
          name: contactInput.name,
          email: contactInput.email,
          subject: contactInput.subject,
          message: contactInput.message,
        });
        if (sent) {
          upstreamData.emailSent = true;
        }
      }

      return NextResponse.json(upstreamData, {
        status: upstream.status,
        headers: responseHeaders,
      });
    } catch {
      return NextResponse.json(
        { message: "Message sent successfully. Shruti will get back to you soon." },
        { status: upstream.status, headers: responseHeaders }
      );
    }
  }

  const bodyBytes = await upstream.arrayBuffer();
  return new NextResponse(bodyBytes, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(req, context);
}
