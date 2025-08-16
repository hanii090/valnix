"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };

export default function ToolsChat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [unseen, setUnseen] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const userScrolledUpRef = useRef(false);

  // autoscroll if user is at bottom; show a “Scroll to latest” chip if not
  const stickToBottom = () => {
    if (!listRef.current) return;
    const el = listRef.current;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    userScrolledUpRef.current = !nearBottom;
    if (!userScrolledUpRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  };

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const onScroll = () => {
      const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      userScrolledUpRef.current = !nearBottom;
      if (nearBottom) setUnseen(false);
    };
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    stickToBottom();
  }, [messages]);

  async function onSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    const content = input.trim();
    if (!content || isStreaming) return;

    const next = [...messages, { role: "user" as const, content }, { role: "assistant" as const, content: "" }];
    setMessages(next);
    setInput("");
    setIsStreaming(true);

    const res = await fetch("/api/generate", {
      method: "POST",
      body: JSON.stringify({ messages: next.filter(m => m.role !== "assistant" || m.content) }),
      headers: { "Content-Type": "application/json" }
    });

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();

    let assistantBuffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });

      // Supports both raw text streaming and SSE "data:" lines
      const parts = chunk
        .split("\n")
        .filter(Boolean)
        .map(l => (l.startsWith("data:") ? l.slice(5).trim() : l));

      for (const p of parts) {
        // if upstream sends JSON events {token:"..."}; otherwise treat as raw text
        try {
          const evt = JSON.parse(p);
          if (evt.token) assistantBuffer += evt.token;
          if (evt.text) assistantBuffer += evt.text;
        } catch {
          assistantBuffer += p;
        }

        setMessages(prev => {
          const copy = [...prev];
          const lastIdx = copy.length - 1;
          copy[lastIdx] = { role: "assistant", content: assistantBuffer };
          return copy;
        });

        if (userScrolledUpRef.current) setUnseen(true);
        stickToBottom();
      }
    }

    setIsStreaming(false);
  }

  return (
    <div className="flex h-[calc(100svh-64px)] flex-col bg-background">
      {/* Messages */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto px-4 pt-4 pb-20 scroll-smooth"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <div className="mx-auto max-w-2xl space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`rounded-2xl p-3 text-sm md:text-base ${
                m.role === "user" ? "bg-muted" : "bg-card"
              }`}
            >
              {m.content || (m.role === "assistant" && <span className="opacity-50">…</span>)}
            </div>
          ))}
        </div>
      </div>

      {/* Composer (mobile-safe, iOS keyboard) */}
      <form
        onSubmit={onSubmit}
        className="sticky bottom-0 inset-x-0 bg-background/80 backdrop-blur border-t"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mx-auto max-w-2xl p-3 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything…"
            className="flex-1 rounded-xl border px-3 py-2 outline-none"
            inputMode="text"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="rounded-xl border px-4 py-2"
          >
            {isStreaming ? "Generating…" : "Send"}
          </button>
        </div>
      </form>

      {/* Scroll-to-latest chip */}
      {unseen && (
        <button
          onClick={() => {
            if (!listRef.current) return;
            listRef.current.scrollTop = listRef.current.scrollHeight;
            setUnseen(false);
          }}
          className="fixed bottom-20 left-1/2 -translate-x-1/2 rounded-full border bg-background px-3 py-1 text-xs shadow"
        >
          New response ↓
        </button>
      )}
    </div>
  );
}
