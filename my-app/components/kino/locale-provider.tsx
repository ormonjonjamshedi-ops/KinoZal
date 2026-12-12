"use client";

import { Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, useContext, useOptimistic, useTransition, type ReactNode } from "react";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { defaultLocale, isLocale, localeCookie, locales, t, type Locale } from "@/lib/kino/i18n";
import { cn } from "@/lib/utils";

const LocaleContext = createContext<Locale>(defaultLocale);
const languageNames = { tg: "Тоҷикӣ", ru: "Русский", en: "English" };

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}

export function LanguagePicker({ className }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selection, selectLocale] = useOptimistic(locale);

  function changeLanguage(value: string) {
    if (!isLocale(value) || value === locale) return;

    startTransition(() => {
      selectLocale(value);
      document.cookie = `${localeCookie}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
      router.refresh();
    });
  }

  return (
    <div className={cn("relative shrink-0 text-muted-foreground", className)}>
      <Languages aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2 z-10 hidden size-3.5 -translate-y-1/2 sm:block" />
      <NativeSelect
        value={selection}
        disabled={isPending}
        onChange={(event) => changeLanguage(event.currentTarget.value)}
        aria-label={t(locale, "Забон", "Язык", "Language")}
        className="[&_[data-slot=native-select]]:h-10 [&_[data-slot=native-select]]:rounded-full [&_[data-slot=native-select]]:pr-6 sm:[&_[data-slot=native-select]]:pr-8 sm:[&_[data-slot=native-select]]:pl-7"
      >
        {locales.map((language) => <NativeSelectOption key={language} value={language} lang={language}>{languageNames[language]}</NativeSelectOption>)}
      </NativeSelect>
    </div>
  );
}
