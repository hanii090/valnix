"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, Rocket, Target, Zap, Crown, Award, Send, Download, Copy, Check, AlertCircle, Loader2 } from "lucide-react";

type Msg = { role: "user" | "assistant"; content: string };

export default function ToolsChat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [unseen, setUnseen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const userScrolledUpRef = useRef(false);

  // autoscroll if user is at bottom; show a "Scroll to latest" chip if not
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

    setError(null);
    setShowUpgradePrompt(false);

    const next = [...messages, { role: "user" as const, content }, { role: "assistant" as const, content: "" }];
    setMessages(next);
    setInput("");
    setIsStreaming(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        body: JSON.stringify({ messages: next.filter(m => m.role !== "assistant" || m.content) }),
        headers: { "Content-Type": "application/json" }
      });

      if (!res.ok) {
        const errorData = await res.json();
        if (errorData.error === "limit_exceeded") {
          setShowUpgradePrompt(true);
          setError(errorData.message);
          // Remove the empty assistant message
          setMessages(prev => prev.slice(0, -1));
          return;
        }
        throw new Error(errorData.error || `HTTP ${res.status}`);
      }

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
    } catch (err) {
      console.error("Generation error:", err);
      setError(err instanceof Error ? err.message : "Failed to generate response");
      // Remove the empty assistant message
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsStreaming(false);
    }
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
              className={`rounded-3xl p-6 text-sm md:text-base shadow-lg transition-all duration-300 hover:shadow-xl ${
                m.role === "user" 
                  ? "bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 ml-8" 
                  : "bg-gradient-to-r from-card/80 to-card/40 border border-border/50 mr-8 backdrop-blur-sm"
              }`}
            >
              {m.content || (m.role === "assistant" && (
                <div className="flex items-center gap-2 opacity-70">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating response...</span>
                </div>
              ))}
            </div>
          ))}
          
          {error && (
            <Card className="p-6 border-0 bg-gradient-to-r from-red-500/10 to-red-600/10 backdrop-blur-sm shadow-xl">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <AlertCircle className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-red-800 mb-2 text-lg">⚠️ Error</h4>
                  <p className="text-red-700 leading-relaxed">{error}</p>
                </div>
              </div>
            </Card>
          )}

          {showUpgradePrompt && (
            <Card className="p-6 border-0 bg-gradient-to-r from-amber-500/10 to-amber-600/10 backdrop-blur-sm shadow-xl">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Crown className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-amber-800 mb-3 text-lg">🚀 Daily Limit Reached</h4>
                  <p className="text-amber-700 mb-4 leading-relaxed">You&apos;ve reached your daily limit! Upgrade your plan for unlimited generations.</p>
                  <Button 
                    size="lg" 
                    onClick={() => window.location.href = "/pricing"}
                    className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <Rocket className="w-4 h-4 mr-2" />
                    Upgrade Plan
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Enhanced Composer (mobile-safe, iOS keyboard) */}
      <form
        onSubmit={onSubmit}
        className="sticky bottom-0 inset-x-0 bg-background/90 backdrop-blur-md border-t border-border/50 shadow-lg"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mx-auto max-w-2xl p-4 flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your business plan…"
            className="flex-1 rounded-2xl border border-border/50 px-4 py-3 outline-none bg-card/50 backdrop-blur-sm focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-300"
            inputMode="text"
            autoComplete="off"
            disabled={isStreaming}
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="rounded-2xl px-6 py-3 disabled:opacity-50 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 disabled:hover:translate-y-0"
          >
            {isStreaming ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send
              </>
            )}
          </button>
        </div>
      </form>

      {/* Enhanced Scroll-to-latest chip */}
      {unseen && (
        <button
          onClick={() => {
            if (!listRef.current) return;
            listRef.current.scrollTop = listRef.current.scrollHeight;
            setUnseen(false);
          }}
          className="fixed bottom-20 left-1/2 -translate-x-1/2 rounded-full border-0 bg-gradient-to-r from-primary to-primary/80 text-white px-4 py-2 text-sm font-medium shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 backdrop-blur-sm"
        >
          <Target className="w-4 h-4 mr-2 inline" />
          New response ↓
        </button>
      )}
    </div>
  );
}
