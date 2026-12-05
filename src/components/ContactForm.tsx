"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { submitContactMessage } from "@/services/api";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");

    try {
      const res = await submitContactMessage({
        name,
        email,
        subject,
        message,
        website,
      });
      setStatus("success");
      setFeedback(res.message);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setWebsite("");
    } catch (err) {
      setStatus("error");
      setFeedback(
        err instanceof Error
          ? err.message
          : "Unable to send your message right now. Please try emailing directly."
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="studio-card space-y-5 rounded-3xl p-6 sm:p-8"
      noValidate
    >
      <div className="space-y-1">
        <h2 className="font-display text-2xl text-[#F5F1FC] sm:text-3xl">
          Send a Message
        </h2>
        <p className="text-sm text-[#F5F1FC]/70">
          Share an opportunity, project inquiry, or question.
        </p>
      </div>

      {/* Honeypot field hidden from human visitors */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="contact-name"
            className="block text-xs font-medium uppercase tracking-[0.14em] text-[#F5F1FC]/80"
          >
            Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-xl border border-[#CDB8FF]/20 bg-[#140F20] px-4 py-3 text-sm text-[#F5F1FC] placeholder:text-[#F5F1FC]/40 focus:border-[#CDB8FF]"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="contact-email"
            className="block text-xs font-medium uppercase tracking-[0.14em] text-[#F5F1FC]/80"
          >
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-xl border border-[#CDB8FF]/20 bg-[#140F20] px-4 py-3 text-sm text-[#F5F1FC] placeholder:text-[#F5F1FC]/40 focus:border-[#CDB8FF]"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="contact-subject"
          className="block text-xs font-medium uppercase tracking-[0.14em] text-[#F5F1FC]/80"
        >
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          required
          minLength={2}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Software Developer Role / Project Inquiry"
          className="w-full rounded-xl border border-[#CDB8FF]/20 bg-[#140F20] px-4 py-3 text-sm text-[#F5F1FC] placeholder:text-[#F5F1FC]/40 focus:border-[#CDB8FF]"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="contact-message"
          className="block text-xs font-medium uppercase tracking-[0.14em] text-[#F5F1FC]/80"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          required
          minLength={5}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell me about the role, project scope, or timeline..."
          className="w-full resize-y rounded-xl border border-[#CDB8FF]/20 bg-[#140F20] px-4 py-3 text-sm text-[#F5F1FC] placeholder:text-[#F5F1FC]/40 focus:border-[#CDB8FF]"
        />
      </div>

      {status === "success" && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
        >
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="rounded-xl border border-[#CDB8FF]/45 bg-[#CDB8FF]/10 px-4 py-3 text-sm text-[#F5F1FC]"
        >
          {feedback}
        </div>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex h-12 items-center gap-2 rounded-full bg-[#CDB8FF] px-7 text-xs font-semibold uppercase tracking-[0.16em] text-[#161124] transition-transform hover:-translate-y-0.5 hover:bg-[#F5F1FC] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "submitting" ? (
          <>
            <Loader2 size={15} className="animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send size={15} />
            Send Message
          </>
        )}
      </button>
    </form>
  );
}
