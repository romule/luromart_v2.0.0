"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, Loader2, RefreshCw, Wand2, X } from "lucide-react";
import { generateCmsTextAction } from "@/actions/ai";
import type { AiFieldKey, AiMode } from "@/lib/ai-prompts";

export default function AiMagicButton({
  fieldKey,
  currentValue,
  extraContext,
  onSelect,
  align = "right",
}: {
  fieldKey: AiFieldKey;
  currentValue: string;
  extraContext?: string;
  onSelect: (value: string) => void;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AiMode>("brainstorm");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const hasDraft = currentValue.trim().length > 0;

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const runGenerate = async (targetMode: AiMode) => {
    setMode(targetMode);
    setLoading(true);
    setError(null);

    const res = await generateCmsTextAction({
      fieldKey,
      mode: targetMode,
      currentText: currentValue,
      extraContext,
    });

    setLoading(false);
    if (res.error) {
      setError(res.error);
      setSuggestions([]);
    } else {
      setSuggestions(res.suggestions || []);
    }
  };

  const handleToggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    setOpen(true);
    if (suggestions.length === 0 && !loading) {
      runGenerate(hasDraft ? "polish" : "brainstorm");
    }
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={handleToggle}
        title="AI Writing Helper"
        className={`h-8 w-8 rounded-lg flex items-center justify-center transition-all cursor-pointer border ${
          open
            ? "bg-primary text-primary-foreground border-primary shadow-sm"
            : "bg-primary/10 hover:bg-primary/20 text-primary border-primary/25"
        }`}
      >
        {loading ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <Sparkles size={14} />
        )}
      </button>

      {open && (
        <div
          className={`absolute top-10 z-50 w-80 sm:w-96 rounded-2xl border border-border bg-card text-foreground shadow-2xl p-3 space-y-3 animate-in fade-in zoom-in-95 duration-150 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {/* HEADER */}
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-border">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
              <Sparkles size={13} /> Magic Writing Helper
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-foreground p-0.5 rounded cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          {/* MODE SWITCHER */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => runGenerate("brainstorm")}
              className={`h-8 rounded-lg text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                mode === "brainstorm"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/40 text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              <Sparkles size={12} /> Brainstorm
            </button>
            <button
              type="button"
              disabled={loading || !hasDraft}
              onClick={() => runGenerate("polish")}
              title={
                hasDraft
                  ? "Polish or translate your current text"
                  : "Type a rough draft first to polish or translate it"
              }
              className={`h-8 rounded-lg text-xs font-bold border transition-colors flex items-center justify-center gap-1.5 ${
                !hasDraft
                  ? "bg-muted/20 text-muted-foreground/40 border-border/50 cursor-not-allowed"
                  : mode === "polish"
                    ? "bg-primary text-primary-foreground border-primary cursor-pointer"
                    : "bg-muted/40 text-muted-foreground border-border hover:text-foreground cursor-pointer"
              }`}
            >
              <Wand2 size={12} /> Polish / Translate
            </button>
          </div>

          {/* RESULTS AREA */}
          {loading ? (
            <div className="py-7 flex flex-col items-center justify-center gap-2 text-xs text-muted-foreground">
              <Loader2 size={18} className="animate-spin text-primary" />
              <span>Crafting ideas...</span>
            </div>
          ) : error ? (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/25 text-xs text-destructive leading-relaxed">
              {error}
            </div>
          ) : (
            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {suggestions.map((option, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onSelect(option);
                    setOpen(false);
                  }}
                  className="w-full text-left p-2.5 rounded-xl border border-border bg-muted/30 hover:bg-primary/10 hover:border-primary/40 text-xs sm:text-sm text-foreground leading-snug transition-colors cursor-pointer whitespace-pre-wrap"
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {/* FOOTER */}
          {!loading && suggestions.length > 0 && (
            <div className="pt-1 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Click any option to apply</span>
              <button
                type="button"
                onClick={() => runGenerate(mode)}
                className="inline-flex items-center gap-1 font-bold text-primary hover:underline cursor-pointer"
              >
                <RefreshCw size={11} /> Regenerate
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
