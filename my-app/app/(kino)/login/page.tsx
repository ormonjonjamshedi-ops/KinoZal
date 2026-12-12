import { Ticket } from "lucide-react";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/kino/login-form";
import { Card, CardContent } from "@/components/ui/card";
import { readSession } from "@/lib/kino/auth";
import { getLocale } from "@/lib/kino/get-locale";
import { t } from "@/lib/kino/i18n";
import { signIn } from "./actions";

export default async function LoginPage() {
  const [session, locale] = await Promise.all([readSession(), getLocale()]);
  if (session) redirect(session.role === "admin" ? "/admin" : "/user");

  return (
    <main className="mx-auto grid w-full max-w-[1060px] flex-1 place-items-center px-5 py-12 sm:px-8 sm:py-16">
      <Card className="w-full gap-0 overflow-hidden rounded-3xl border border-border bg-card py-0 ring-0 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div aria-hidden="true" className="relative isolate min-h-34 overflow-hidden bg-[#123249] sm:min-h-[480px]">
          <Image src="/kino/cinema-poster.jpg" alt="" fill sizes="(min-width: 640px) 46vw, 95vw" className="-z-20 object-cover brightness-85 hue-rotate-[172deg] saturate-85" />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#071221] via-[#071221]/32 to-transparent" />
          <div className="absolute inset-x-5 bottom-5 flex items-center gap-3 sm:inset-x-8 sm:bottom-9">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground sm:size-12"><Ticket className="size-6 -rotate-12" /></span>
            <span className="text-2xl font-black tracking-[-0.075em] sm:text-4xl">KINO<span className="text-primary">ZAL</span></span>
          </div>
        </div>
        <CardContent className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
          <h1 className="text-[clamp(2rem,3.85vw,3.6rem)] leading-none font-black tracking-[-0.065em]">{t(locale, "Воридшавӣ", "Вход в KinoZal", "Sign in to KinoZal")}</h1>
          <p className="mt-3 mb-6 text-base text-muted-foreground">{t(locale, "Бо дилхоҳ логин ва парол ҳамчун корбар ворид шавед. Барои панели админ логин ва калиди админро истифода баред.", "Войдите как пользователь с любым логином и паролем. Для панели администратора используйте логин и ключ администратора.", "Sign in as a user with any login and password. Use the admin login and key to open the admin dashboard.")}</p>
          <LoginForm action={signIn} />
        </CardContent>
      </Card>
    </main>
  );
}
