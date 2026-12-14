"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from "react";
import { Info, AlertTriangle, Ban } from "lucide-react";

export type InfoTone = "default" | "info" | "warning" | "muted";

export interface InfoHint {
  title?: string;
  text: string;
  tone?: InfoTone;
}

interface InfoViewActionsValue {
  setHint: (hint: InfoHint) => void;
  clearHint: () => void;
  bindInfo: (hint: InfoHint) => {
    onMouseEnter: () => void;
    onMouseLeave: () => void;
    onFocus: () => void;
    onBlur: () => void;
  };
}

const FALLBACK_HINT: InfoHint = {
  title: "Quick Tip",
  text: "Hover over any control to see what it does.",
  tone: "default",
};

// Split contexts so hover/focus updates ONLY re-render <InfoViewBox />
// and never re-render forms, calendars, or dialogs using useInfoView().
const InfoViewStateContext = createContext<InfoHint>(FALLBACK_HINT);
const InfoViewActionsContext = createContext<InfoViewActionsValue | null>(null);

export function InfoViewProvider({
  defaultHint = FALLBACK_HINT,
  children,
}: {
  defaultHint?: InfoHint;
  children: React.ReactNode;
}) {
  const [activeHint, setActiveHint] = useState<InfoHint | null>(null);

  const setHint = useCallback((next: InfoHint) => {
    setActiveHint(next);
  }, []);

  const clearHint = useCallback(() => {
    setActiveHint(null);
  }, []);

  const bindInfo = useCallback(
    (hint: InfoHint) => ({
      onMouseEnter: () => setActiveHint(hint),
      onMouseLeave: () => setActiveHint(null),
      onFocus: () => setActiveHint(hint),
      onBlur: () => setActiveHint(null),
    }),
    [],
  );

  // Stable reference for the lifetime of the provider
  const actions = useMemo<InfoViewActionsValue>(
    () => ({ setHint, clearHint, bindInfo }),
    [setHint, clearHint, bindInfo],
  );

  const currentHint = activeHint ?? defaultHint;

  return (
    <InfoViewActionsContext.Provider value={actions}>
      <InfoViewStateContext.Provider value={currentHint}>
        {children}
      </InfoViewStateContext.Provider>
    </InfoViewActionsContext.Provider>
  );
}

export function useInfoView(): InfoViewActionsValue {
  const ctx = useContext(InfoViewActionsContext);
  if (!ctx) {
    return {
      setHint: () => {},
      clearHint: () => {},
      bindInfo: () => ({
        onMouseEnter: () => {},
        onMouseLeave: () => {},
        onFocus: () => {},
        onBlur: () => {},
      }),
    };
  }
  return ctx;
}

export function InfoViewBox({ className = "" }: { className?: string }) {
  const hint = useContext(InfoViewStateContext);
  const tone = hint.tone || "default";

  const toneStyles: Record<
    InfoTone,
    { container: string; title: string; icon: React.ReactNode }
  > = {
    default: {
      container: "bg-muted/45 border-border text-muted-foreground",
      title: "text-foreground/80",
      icon: <Info size={13} className="text-muted-foreground shrink-0" />,
    },
    info: {
      container: "bg-primary/5 border-primary/25 text-foreground/85",
      title: "text-primary",
      icon: <Info size={13} className="text-primary shrink-0" />,
    },
    warning: {
      container:
        "bg-amber-500/10 border-amber-500/35 text-amber-950 dark:text-amber-100",
      title: "text-amber-700 dark:text-amber-400",
      icon: (
        <AlertTriangle
          size={13}
          className="text-amber-600 dark:text-amber-400 shrink-0"
        />
      ),
    },
    muted: {
      container: "bg-muted/70 border-border text-muted-foreground",
      title: "text-foreground/75",
      icon: <Ban size={13} className="text-muted-foreground shrink-0" />,
    },
  };

  const style = toneStyles[tone];

  return (
    <div
      aria-live="polite"
      className={`h-[84px] p-3 rounded-xl border transition-colors duration-150 flex flex-col justify-center gap-1 overflow-hidden ${style.container} ${className}`}
    >
      <p
        className={`text-xs font-bold flex items-center gap-1.5 leading-none ${style.title}`}
      >
        {style.icon}
        <span className="truncate">{hint.title || "Info"}</span>
      </p>
      <p className="text-xs leading-snug line-clamp-2 opacity-90">
        {hint.text}
      </p>
    </div>
  );
}
