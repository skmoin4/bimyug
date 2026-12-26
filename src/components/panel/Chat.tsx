"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { SendHorizontal } from "lucide-react";

export type ChatMessage = { id: number; body: string; sender: string; role: string; mine: boolean; at: string };

/**
 * Message list + composer. New messages arrive by re-fetching the page every few
 * seconds while the tab is visible, which keeps the chat simple and reliable.
 */
export function ChatThread({
  messages,
  action,
  hidden,
  placeholder = "Type a message…",
}: {
  messages: ChatMessage[];
  action: (formData: FormData) => Promise<void>;
  hidden: Record<string, string | number>;
  placeholder?: string;
}) {
  const router = useRouter();
  const end = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const lastId = messages[messages.length - 1]?.id ?? 0;

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 5000);
    return () => clearInterval(timer);
  }, [router]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [lastId]);

  return (
    <div className="flex h-[min(70vh,640px)] flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto rounded-2xl bg-[#f6f8fb] p-4" aria-live="polite">
        {messages.length === 0 && <p className="py-10 text-center text-sm text-[var(--p-muted)]">No messages yet. Say hello.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                m.mine ? "rounded-br-md bg-[#d32118] text-white" : "rounded-bl-md bg-white text-[var(--p-ink)]"
              }`}
            >
              {!m.mine && (
                <p className="mb-0.5 text-[11px] font-semibold text-[var(--p-accent)]">
                  {m.sender}
                  {m.role !== "STUDENT" && <span className="ml-1.5 rounded bg-[var(--p-tint)] px-1.5 py-0.5 text-[9px] uppercase">Staff</span>}
                </p>
              )}
              <p className="whitespace-pre-wrap break-words">{m.body}</p>
              <p className={`mt-1 text-right text-[10px] ${m.mine ? "text-white/70" : "text-[var(--p-muted)]"}`}>{m.at}</p>
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>

      <form
        ref={form}
        action={async (fd) => {
          await action(fd);
          form.current?.reset();
          router.refresh();
        }}
        className="mt-3 flex gap-2"
      >
        {Object.entries(hidden).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <input name="body" className="field" placeholder={placeholder} maxLength={2000} autoComplete="off" aria-label="Message" required />
        <button type="submit" className="btn btn-primary" aria-label="Send">
          <SendHorizontal size={18} />
        </button>
      </form>
    </div>
  );
}
