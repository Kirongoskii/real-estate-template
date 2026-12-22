"use client";

import React, { useState } from "react";
import { X, Send, Sparkles, ArrowUpRight } from "lucide-react";
import type { ResidenceTierId } from "@/lib/properties";

interface Message {
  role: "assistant" | "user";
  text: string;
  suggestedTier?: ResidenceTierId;
  suggestedListing?: string;
  suggestedBudgetKsh?: number;
  suggestedFinancing?: string;
}

interface AiConciergeProps {
  open: boolean;
  onClose: () => void;
  onApplySuggestion: (payload: {
    tier?: ResidenceTierId;
    listing?: string;
    budgetKsh?: number;
    financing?: string;
  }) => void;
}

const QUICK_PROMPTS = [
  "Compare Westlands vs Karen rental yields",
  "How does the 0% 24-month off-plan plan work?",
  "Stamp duty & legal costs on KSh 42M unit",
  "Tell me about the Duplex Penthouse",
];

export default function AiConcierge({
  open,
  onClose,
  onApplySuggestion,
}: AiConciergeProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Good day. I am the Kibo Residences Private Client Advisor. Ask me about KSh/USD pricing, off-plan payment milestones, Nairobi rental yields, Kenyan stamp duty, or let me pre-fill a private architectural tour.",
    },
  ]);

  if (!open) return null;

  async function sendQuestion(question: string) {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            data.reply ||
            "I would be delighted to arrange a private viewing with our Westlands sales director.",
          suggestedTier: data.suggestedTier,
          suggestedListing: data.suggestedListing,
          suggestedBudgetKsh: data.suggestedBudgetKsh,
          suggestedFinancing: data.suggestedFinancing,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Our advisory desk is momentarily busy. You may schedule a private tour directly below or reach us on WhatsApp at +254 113 196 070.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Kibo AI Property Concierge"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#A87C4F]/35 bg-[#121211] text-[#F4F0E8] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <div className="flex items-center gap-2 font-mono-tabular text-[10px] tracking-[0.26em] text-[#C89763] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Private Client Desk
            </div>
            <h2 className="font-display mt-1 text-2xl font-normal tracking-wide text-[#F4F0E8]">
              Kibo Property Concierge
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Concierge"
            className="cursor-pointer border border-white/15 p-2 text-[#A59E92] transition hover:border-[#A87C4F] hover:text-[#F4F0E8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${
                m.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[90%] border px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "border-[#A87C4F] bg-[#A87C4F]/15 text-[#F4F0E8]"
                    : "border-white/10 bg-[#1B1A18] text-[#E6E0D5]"
                }`}
              >
                {m.text}
                {m.role === "assistant" && m.suggestedListing && (
                  <button
                    type="button"
                    onClick={() => {
                      onApplySuggestion({
                        tier: m.suggestedTier,
                        listing: m.suggestedListing,
                        budgetKsh: m.suggestedBudgetKsh,
                        financing: m.suggestedFinancing,
                      });
                      onClose();
                    }}
                    className="mt-3 flex w-full cursor-pointer items-center justify-between border border-[#A87C4F]/60 bg-[#121211] px-3 py-2 font-mono-tabular text-[11px] tracking-[0.12em] text-[#C89763] uppercase transition hover:bg-[#A87C4F] hover:text-[#121211]"
                  >
                    <span>Pre-fill Viewing: {m.suggestedListing}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="font-mono-tabular text-xs tracking-wider text-[#A87C4F]">
              Reviewing portfolio specifications...
            </div>
          )}
        </div>

        <div className="border-t border-white/10 bg-[#171614] px-6 py-4">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuestion(q)}
                className="cursor-pointer border border-white/15 px-2.5 py-1 text-[11px] text-[#B8B1A5] transition hover:border-[#A87C4F] hover:text-[#F4F0E8]"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about pricing, yields, stamp duty..."
              className="flex-1 border border-white/15 bg-[#121211] px-3.5 py-2.5 text-sm text-[#F4F0E8] placeholder:text-[#787268] focus:border-[#A87C4F] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="cursor-pointer bg-[#A87C4F] px-4 py-2.5 text-[#121211] transition hover:bg-[#C89763] disabled:opacity-40"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
