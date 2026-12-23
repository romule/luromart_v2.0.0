"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Search, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SERVICE_ICON_CATALOG } from "@/components/ServicesGridClient";

const QUICK_TAGS = [
  { query: "art", label: "Art", labelUk: "Арт" },
  { query: "portrait", label: "Portrait", labelUk: "Портрет" },
  { query: "school", label: "School", labelUk: "Школа" },
  { query: "kids", label: "Kids", labelUk: "Діти" },
  { query: "gift", label: "Gift", labelUk: "Подарунок" },
  { query: "nature", label: "Nature", labelUk: "Природа" },
];

export default function IconSearchPopover({
  isUk,
  selectedIcon,
  disabled,
  onSelectIcon,
}: {
  isUk: boolean;
  selectedIcon: string;
  disabled?: boolean;
  onSelectIcon: (iconId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SERVICE_ICON_CATALOG;
    return SERVICE_ICON_CATALOG.filter(
      (item) =>
        item.id.includes(q) ||
        item.label.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }, [query]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        className="ml-auto inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border-2 border-dashed border-primary/60 bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold transition-colors shrink-0 cursor-pointer disabled:opacity-50"
      >
        <Search size={14} />
        <span>{isUk ? "Пошук іконок" : "Search Icons"}</span>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[320px] sm:w-[360px] p-3 rounded-2xl border border-border bg-card shadow-xl space-y-3"
      >
        {/* SEARCH INPUT */}
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isUk
                ? "Пошук: школа, подарунок, портрет..."
                : "Search: school, gift, portrait, nature..."
            }
            className="pl-8 h-9 rounded-xl bg-background border-input text-xs"
          />
        </div>

        {/* 1-CLICK SHORTCUT CHIPS */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_TAGS.map((tag) => (
            <button
              key={tag.query}
              type="button"
              onClick={() =>
                setQuery((prev) =>
                  prev.trim().toLowerCase() === tag.query ? "" : tag.query,
                )
              }
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                query.trim().toLowerCase() === tag.query
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/40 text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              {isUk ? tag.labelUk : tag.label}
            </button>
          ))}
        </div>

        {/* RESULTS GRID (100% LOCAL LUCIDE VECTOR ICONS) */}
        <div className="min-h-[168px] max-h-[220px] overflow-y-auto pr-1">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-6 gap-1.5">
              {filtered.map((item) => {
                const isSelected = selectedIcon === item.id;
                const IconComp = item.Icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => {
                      onSelectIcon(item.id);
                      setOpen(false);
                    }}
                    className={`h-10 w-full rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary shadow-xs"
                        : "bg-muted/25 text-foreground border-border hover:bg-primary/15 hover:text-primary hover:border-primary/50"
                    }`}
                  >
                    <IconComp size={18} />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="h-[168px] flex flex-col items-center justify-center gap-1.5 text-center text-xs text-muted-foreground px-4">
              <Sparkles size={18} className="opacity-45" />
              <span>
                {isUk
                  ? "Нічого не знайдено. Спробуйте інше слово."
                  : "No icons found. Try another keyword."}
              </span>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
