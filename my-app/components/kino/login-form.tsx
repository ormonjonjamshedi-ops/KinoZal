"use client";

import { useActionState } from "react";
import { KeyRound, LogIn, UserRound } from "lucide-react";
import { useLocale } from "@/components/kino/locale-provider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t } from "@/lib/kino/i18n";

export function LoginForm({ action }: { action: (previous: string | null, data: FormData) => Promise<string> }) {
  const locale = useLocale();
  const [error, submit, pending] = useActionState(action, null);

  return (
    <form action={submit} className="grid gap-4" aria-busy={pending}>
      <div className="grid gap-2">
        <Label htmlFor="kino-login">{t(locale, "Логин", "Логин", "Login")}</Label>
        <div className="relative">
          <UserRound aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="kino-login" name="login" autoComplete="username" required maxLength={100} className="h-12 rounded-xl pl-10 text-base" />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="kino-key">{t(locale, "Парол ё калид", "Пароль или ключ", "Password or key")}</Label>
        <div className="relative">
          <KeyRound aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="kino-key" name="key" type="password" autoComplete="current-password" required maxLength={1024} className="h-12 rounded-xl pl-10 text-base" />
        </div>
      </div>
      {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
      <Button type="submit" disabled={pending} className="mt-2 h-12 gap-2.5 rounded-full text-base font-bold">
        <LogIn aria-hidden="true" />
        {pending ? t(locale, "Ворид шуда истодааст…", "Вход…", "Signing in…") : t(locale, "Ворид шудан", "Войти", "Sign in")}
      </Button>
    </form>
  );
}
