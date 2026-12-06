import type { Request, Response, NextFunction } from "express";
import * as contactService from "../services/contactService.js";
import * as emailService from "../services/emailService.js";
import { AppError } from "../middleware/errorHandler.js";

export async function submitContact(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { name, email, subject, message, website } = req.body as {
      name: string;
      email: string;
      subject: string;
      message: string;
      website?: string;
    };

    // Silently accept & discard bot honeypot submissions
    if (website && website.trim().length > 0) {
      res.status(201).json({ message: "Thank you for reaching out!" });
      return;
    }

    const saved = await contactService.saveContactMessage({
      name,
      email,
      subject,
      message,
    });

    const mailResult = await emailService.sendContactNotification({
      id: saved.id,
      name,
      email,
      subject,
      message,
    });

    if (!mailResult.sent) {
      console.warn(
        `[contactController] Inquiry #${saved.id} saved in DB, but email notification was not sent (provider=${mailResult.provider}, skipped=${Boolean(mailResult.skipped)}).`
      );
    }

    res.status(201).json({
      message: "Message sent successfully. Shruti will get back to you soon.",
      id: saved.id,
      emailSent: mailResult.sent,
      emailProvider: mailResult.provider,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMessages(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const messages = await contactService.listContactMessages();
    res.json(messages);
  } catch (err) {
    next(err);
  }
}

export async function toggleRead(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid message ID.", 400);
    }
    const isRead = Boolean(req.body?.isRead ?? true);
    const updated = await contactService.markMessageRead(id, isRead);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function removeMessage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid message ID.", 400);
    }
    await contactService.deleteContactMessage(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
