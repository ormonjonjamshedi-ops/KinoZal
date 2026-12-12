import { Armchair, Clapperboard } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountLayout } from "@/components/kino/account-layout";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { readSession } from "@/lib/kino/auth";
import { getLocale } from "@/lib/kino/get-locale";
import { t } from "@/lib/kino/i18n";
import { cn } from "@/lib/utils";

export default async function UserPage() {
  const [session, locale] = await Promise.all([readSession(), getLocale()]);
  if (!session) redirect("/login");
  if (session.role === "admin") redirect("/admin");

  const links = [
    { href: "/#afisha", icon: Clapperboard, title: t(locale, "Афиша", "Афиша", "What's on"), description: t(locale, "Филм, консерт ё мултфилмро интихоб кунед.", "Выберите фильм, концерт или мультфильм.", "Find a film, concert, or animation.") },
    { href: "/#zalho", icon: Armchair, title: t(locale, "Залҳои 3D", "Залы 3D", "3D halls"), description: t(locale, "Залҳо ва ҷойгиршавии курсиҳоро бинед.", "Осмотрите залы и расположение мест.", "Explore the halls and seating layouts.") },
  ];

  return (
    <AccountLayout role="user" title={t(locale, `Салом, ${session.login}`, `Здравствуйте, ${session.login}`, `Welcome, ${session.login}`)}>
      <div className="grid gap-4 sm:grid-cols-2">
        {links.map(({ href, icon: Icon, title, description }) => (
          <Card key={href} className="border border-border py-0 ring-0">
            <CardContent className="flex flex-col items-start gap-3 p-6">
              <Icon aria-hidden="true" className="size-6 text-primary" />
              <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
              <p className="text-base text-muted-foreground">{description}</p>
              <Link href={href} className={cn(buttonVariants({ variant: "outline" }), "mt-2 h-10 rounded-full px-4")}>
                {t(locale, "Кушодан", "Открыть", "Open")} <span className="sr-only">{title}</span>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </AccountLayout>
  );
}
