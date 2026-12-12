"use client";

import { LogOut, ShieldCheck, Ticket } from "lucide-react";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

import { signOut } from "@/app/(kino)/login/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { t } from "@/lib/kino/i18n";

import { useLocale } from "./locale-provider";

function SignOutButton() {
  const locale = useLocale();
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant="outline" className="h-10 rounded-full px-4" disabled={pending}>
      <LogOut aria-hidden="true" />
      {pending ? t(locale, "Дар ҳоли баромадан…", "Выход…", "Signing out…") : t(locale, "Баромадан", "Выйти", "Sign out")}
    </Button>
  );
}

export function AccountLayout({ role, title, children }: { role: "admin" | "user"; title: string; children: ReactNode }) {
  const locale = useLocale();
  const Icon = role === "admin" ? ShieldCheck : Ticket;
  const accountLabel = role === "admin"
    ? t(locale, "Ҳисоби админ", "Аккаунт администратора", "Admin account")
    : t(locale, "Ҳисоби корбар", "Аккаунт пользователя", "User account");

  return (
    <main className="mx-auto grid w-full max-w-[1440px] gap-6 px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
      <Card className="rounded-3xl border border-border bg-[radial-gradient(ellipse_at_92%_12%,#245367,#172440_58%,#111c30)] py-0 ring-0">
        <CardContent className="flex flex-wrap items-start justify-between gap-5 px-6 py-8 sm:px-9 sm:py-12">
          <div className="min-w-0">
            <Badge variant="outline" className="h-8 rounded-full border-primary/40 bg-primary/10 px-3 text-sm text-primary">
              <Icon aria-hidden="true" /> {accountLabel}
            </Badge>
            <h1 className="mt-5 text-4xl leading-none font-black tracking-[-0.06em] wrap-break-word sm:text-6xl">{title}</h1>
          </div>
          <form action={signOut}><SignOutButton /></form>
        </CardContent>
      </Card>
      {children}
    </main>
  );
}
