"use client";

import { AlertIcon, InfoIcon } from "@/components/icons";
import type { CardMessage, MessageTone } from "@/lib/documents/card";

const TONES: Record<MessageTone, { box: string; title: string; role: "status" | "alert" }> = {
  info: { box: "bg-muted border-default", title: "text-primary", role: "status" },
  warning: { box: "bg-warning border-warning", title: "text-warning", role: "status" },
  error: { box: "bg-error border-error", title: "text-error", role: "alert" },
};

/** What is happening with a document, and what the advisor can do. */
export function StatusMessage({ message: { tone, title, text } }: { message: CardMessage }) {
  const look = TONES[tone];
  const Icon = tone === "info" ? InfoIcon : AlertIcon;

  return (
    <div role={look.role} className={`flex gap-2.5 rounded-lg border p-3 text-sm ${look.box}`}>
      <Icon className={`mt-px size-4.5 shrink-0 ${look.title}`} />
      <div className="flex min-w-0 flex-col gap-0.5 wrap-anywhere">
        <p className={`font-medium ${look.title}`}>{title}</p>
        {text && <p className="text-secondary">{text}</p>}
      </div>
    </div>
  );
}
