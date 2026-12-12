import Link from "next/link";
import { Film } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getLocale } from "@/lib/kino/get-locale";
import { t } from "@/lib/kino/i18n";
import { cn } from "@/lib/utils";

export default async function EventNotFound() {
  const locale = await getLocale();
  return (
    <main className="mx-auto grid min-h-[65vh] w-full max-w-[1360px] place-items-center px-5 py-16 text-center">
      <Card className="w-full max-w-xl border border-primary/20 bg-linear-to-b from-card to-background py-0 ring-0">
        <CardContent className="flex flex-col items-center gap-4 px-6 py-10 sm:px-12 sm:py-14">
          <span className="grid size-14 place-items-center rounded-2xl border border-primary/25 bg-primary/10">
            <Film aria-hidden="true" className="size-6 text-primary" />
          </span>
          <h1 className="text-4xl leading-tight font-black tracking-[-0.055em] sm:text-5xl">{t(locale, "Намоиш ёфт нашуд", "Событие не найдено", "Event not found")}</h1>
          <p className="text-base text-muted-foreground">{t(locale, "Аз ҷадвал намоиши дигарро интихоб кунед.", "Выберите другое событие в афише.", "Choose another event from the schedule.")}</p>
          <Link className={cn(buttonVariants({ size: "lg" }), "mt-2 h-11 rounded-full px-5")} href="/#afisha">{t(locale, "Ба афиша", "К афише", "Back to the schedule")}</Link>
        </CardContent>
      </Card>
    </main>
  );
}
