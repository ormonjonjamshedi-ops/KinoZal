import type { Metadata } from "next";
import Link from "next/link";
import { LogIn, MapPin, Ticket, UserRound } from "lucide-react";
import { LanguagePicker, LocaleProvider } from "@/components/kino/locale-provider";
import { buttonVariants } from "@/components/ui/button";
import { readSessionToken } from "@/lib/kino/auth";
import { getLocale } from "@/lib/kino/get-locale";
import { t, type Locale } from "@/lib/kino/i18n";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: { default: t(locale, "KinoZal — Афишаи Душанбе", "KinoZal — Афиша Душанбе", "KinoZal — What's on in Dushanbe"), template: "%s | KinoZal" },
    description: t(locale, "Ҷадвали кино, консерт ва мултфилмҳо дар Душанбе.", "Фильмы, концерты и мультфильмы в Душанбе.", "Films, concerts, and animation in Dushanbe."),
  };
}

function Brand({ locale }: { locale: Locale }) {
  return (
    <Link href="/" aria-label={t(locale, "KinoZal — саҳифаи асосӣ", "KinoZal — главная", "KinoZal home")} className="group/brand inline-flex w-fit shrink-0 items-center gap-2.5 rounded-lg outline-offset-4 sm:gap-3">
      <span className="grid size-9 place-items-center rounded-[0.65rem] bg-primary text-primary-foreground shadow-[0_10px_35px_#98eadb32] transition-transform motion-safe:group-hover/brand:-rotate-6 sm:size-10">
        <Ticket aria-hidden="true" className="size-5 -rotate-12 sm:size-6" strokeWidth={2.1} />
      </span>
      <span className="text-xl leading-none font-black tracking-[-0.09em] sm:text-2xl">
        KINO<span className="text-primary">ZAL</span>
      </span>
    </Link>
  );
}

export default async function KinoLayout({ children }: { children: React.ReactNode }) {
  const [locale, token] = await Promise.all([getLocale(), readSessionToken()]);
  const accountLabel = token ? t(locale, "Ҳисоб", "Аккаунт", "Account") : t(locale, "Воридшавӣ", "Войти", "Sign in");
  const AccountIcon = token ? UserRound : LogIn;

  return (
    <LocaleProvider locale={locale}>
      <div lang={locale} className="dark kino-theme flex min-h-screen flex-col bg-background text-foreground">
        <header className="relative z-20 border-b border-white/10 bg-background">
          <div className="mx-auto grid max-w-[1440px] grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 px-4 pt-3.5 sm:px-8 md:min-h-[72px] md:grid-cols-[1fr_auto_1fr] md:gap-x-6 md:pt-0 lg:px-12">
            <Brand locale={locale} />
            <nav aria-label={t(locale, "Паймоиш", "Навигация", "Navigation")} className="order-3 col-span-2 flex min-w-0 items-center gap-1 pb-1.5 md:order-2 md:col-span-1 md:gap-2 md:pb-0">
              <Link href="/#afisha" className={cn(buttonVariants({ variant: "ghost" }), "h-10 rounded-full px-3 text-muted-foreground hover:bg-primary/10 hover:text-foreground md:px-5")}>
                {t(locale, "Афиша", "Афиша", "What's on")}
              </Link>
              <Link href="/#zalho" className={cn(buttonVariants({ variant: "ghost" }), "h-10 rounded-full px-3 text-muted-foreground hover:bg-primary/10 hover:text-foreground md:px-5")}>
                {t(locale, "Залҳои 3D", "Залы 3D", "3D halls")}
              </Link>
            </nav>
            <div className="order-2 flex items-center justify-self-end gap-2 md:order-3">
              <LanguagePicker />
              <Link href="/login" aria-label={accountLabel} className={cn(buttonVariants({ variant: "outline" }), "h-10 gap-2 rounded-full border-white/15 bg-white/5 px-3 sm:px-4")}>
                <AccountIcon aria-hidden="true" className="size-4 text-primary" />
                <span className="hidden lg:inline">{accountLabel}</span>
              </Link>
            </div>
          </div>
        </header>
        {children}
        <footer className="mt-auto border-t border-white/10 bg-[#0c1526]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-6 px-5 py-8 sm:px-8 lg:px-12">
            <Brand locale={locale} />
            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin aria-hidden="true" className="size-4 text-primary" />
              {t(locale, "Душанбе, Тоҷикистон", "Душанбе, Таджикистан", "Dushanbe, Tajikistan")}
            </p>
          </div>
        </footer>
      </div>
    </LocaleProvider>
  );
}
