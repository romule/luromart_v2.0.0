"use client";

import { createContext, useContext, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Globe, Check } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  ADMIN_LOCALES,
  ADMIN_LOCALE_COOKIE,
  ADMIN_LOCALE_META,
  PUBLIC_LOCALES,
  PUBLIC_LOCALE_COOKIE,
  PUBLIC_LOCALE_META,
  type AdminLocale,
  type PublicLocale,
} from "@/i18n/config";
import { ADMIN_DICTIONARY, PUBLIC_DICTIONARY } from "@/i18n/dictionaries";

interface LocaleContextValue {
  publicLocale: PublicLocale;
  adminLocale: AdminLocale;
  setPublicLocale: (next: PublicLocale) => void;
  setAdminLocale: (next: AdminLocale) => void;
  tPublic: (typeof PUBLIC_DICTIONARY)[PublicLocale];
  tAdmin: (typeof ADMIN_DICTIONARY)[AdminLocale];
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function setLocaleCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; SameSite=Lax`;
}

export function LocaleProvider({
  initialPublicLocale,
  initialAdminLocale,
  children,
}: {
  initialPublicLocale: PublicLocale;
  initialAdminLocale: AdminLocale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [publicLocale, setPublicState] =
    useState<PublicLocale>(initialPublicLocale);
  const [adminLocale, setAdminState] =
    useState<AdminLocale>(initialAdminLocale);

  const setPublicLocale = (next: PublicLocale) => {
    setPublicState(next);
    setLocaleCookie(PUBLIC_LOCALE_COOKIE, next);
    router.refresh();
  };

  const setAdminLocale = (next: AdminLocale) => {
    setAdminState(next);
    setLocaleCookie(ADMIN_LOCALE_COOKIE, next);
    router.refresh();
  };

  return (
    <LocaleContext.Provider
      value={{
        publicLocale,
        adminLocale,
        setPublicLocale,
        setAdminLocale,
        tPublic: PUBLIC_DICTIONARY[publicLocale],
        tAdmin: ADMIN_DICTIONARY[adminLocale],
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used inside <LocaleProvider>");
  }
  return ctx;
}

export function LanguageSwitcher({
  variant = "auto",
}: {
  variant?: "auto" | "public" | "admin";
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { publicLocale, adminLocale, setPublicLocale, setAdminLocale } =
    useLocale();

  const isAdminMode =
    variant === "admin" ||
    (variant === "auto" && pathname?.startsWith("/admin"));

  const activeShort = isAdminMode
    ? ADMIN_LOCALE_META[adminLocale].short
    : PUBLIC_LOCALE_META[publicLocale].short;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        title={isAdminMode ? "Admin Language" : "Website Language"}
        className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl border border-border bg-background/70 hover:bg-muted text-foreground text-xs font-bold transition-colors cursor-pointer"
      >
        <Globe size={15} className="text-muted-foreground" />
        <span>{activeShort}</span>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-44 p-1.5 rounded-xl border border-border bg-card text-foreground shadow-xl z-[80]"
      >
        <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          {isAdminMode ? "Admin Panel" : "Language"}
        </p>

        <div className="flex flex-col gap-0.5 mt-0.5">
          {isAdminMode
            ? ADMIN_LOCALES.map((loc) => {
                const active = adminLocale === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setAdminLocale(loc);
                      setOpen(false);
                    }}
                    className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                      active
                        ? "bg-primary/15 text-primary font-bold"
                        : "text-foreground hover:bg-muted font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-5 text-[10px] font-extrabold text-muted-foreground">
                        {ADMIN_LOCALE_META[loc].short}
                      </span>
                      <span>{ADMIN_LOCALE_META[loc].nativeName}</span>
                    </span>
                    {active && <Check size={13} className="text-primary" />}
                  </button>
                );
              })
            : PUBLIC_LOCALES.map((loc) => {
                const active = publicLocale === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setPublicLocale(loc);
                      setOpen(false);
                    }}
                    className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                      active
                        ? "bg-primary/15 text-primary font-bold"
                        : "text-foreground hover:bg-muted font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-5 text-[10px] font-extrabold text-muted-foreground">
                        {PUBLIC_LOCALE_META[loc].short}
                      </span>
                      <span>{PUBLIC_LOCALE_META[loc].nativeName}</span>
                    </span>
                    {active && <Check size={13} className="text-primary" />}
                  </button>
                );
              })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
