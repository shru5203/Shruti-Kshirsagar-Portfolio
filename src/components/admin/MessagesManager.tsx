"use client";

import { Mail, MailOpen, Trash2 } from "lucide-react";
import { deleteAdminMessage, markAdminMessageRead } from "@/services/api";
import type { ContactMessage } from "@/types";

interface Props {
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
}

export function MessagesManager({ messages, onRefresh }: Props) {
  async function handleToggleRead(msg: ContactMessage) {
    await markAdminMessageRead(msg.id, !msg.isRead);
    await onRefresh();
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this message?")) return;
    await deleteAdminMessage(id);
    await onRefresh();
  }

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl text-[#f5efe2]">
        Contact Messages ({messages.length})
      </h2>

      {messages.length === 0 ? (
        <div className="studio-card rounded-2xl p-8 text-center text-sm text-[#f5efe2]/60">
          No messages received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <article
              key={msg.id}
              className={`studio-card rounded-2xl p-6 ${
                !msg.isRead ? "border-[#CDB8FF]/55" : ""
              }`}
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-[#F5F1FC]">
                      {msg.subject}
                    </h3>
                    {!msg.isRead && (
                      <span className="rounded-full bg-[#CDB8FF]/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#CDB8FF]">
                        Unread
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#f5efe2]/65">
                    From <span className="text-[#f5efe2]">{msg.name}</span> (
                    <a
                      href={`mailto:${msg.email}`}
                      className="underline hover:text-[#ff7b47]"
                    >
                      {msg.email}
                    </a>
                    ) • {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleRead(msg)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#f5efe2]/15 px-3 text-xs text-[#f5efe2]/85 hover:border-[#f5efe2]/40"
                  >
                    {msg.isRead ? <Mail size={13} /> : <MailOpen size={13} />}
                    {msg.isRead ? "Mark Unread" : "Mark Read"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    aria-label="Delete message"
                    className="inline-flex h-9 items-center justify-center rounded-lg border border-[#eb4b98]/30 px-3 text-xs text-[#ffd0df] hover:bg-[#eb4b98]/15"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#f5efe2]/80">
                {msg.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
