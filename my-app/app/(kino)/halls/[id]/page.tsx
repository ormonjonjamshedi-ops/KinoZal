import { Armchair, Layers3, Rows3, Ticket } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HallScene } from "@/components/kino/hall-scene";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getHall, KinoApiError } from "@/lib/kino/api";
import { hallDescription, hallLabel } from "@/lib/kino/format";
import { getLocale } from "@/lib/kino/get-locale";
import { t } from "@/lib/kino/i18n";
import type { Hall } from "@/lib/kino/types";
import { cn } from "@/lib/utils";

export default async function HallPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, locale] = await Promise.all([params, getLocale()]);
  let hall: Hall;

  try {
    hall = await getHall(id);
  } catch (error) {
    if (error instanceof KinoApiError && error.status === 404) notFound();

    return (
      <main className="mx-auto w-full max-w-[1360px] px-5 py-14 sm:px-8 lg:px-12">
        <Link href="/#zalho" className={buttonVariants({ variant: "outline", size: "lg" })}>
          {t(locale, "Ҳамаи залҳо", "Все залы", "All halls")}
        </Link>
        <Alert className="mt-6 max-w-lg p-5" variant="destructive">
          <AlertTitle>{t(locale, "Залро бор карда натавонистем", "Не удалось загрузить зал", "We couldn’t load the hall")}</AlertTitle>
          <AlertDescription>{t(locale, "Каме дертар боз кӯшиш кунед.", "Попробуйте немного позже.", "Please try again shortly.")}</AlertDescription>
        </Alert>
      </main>
    );
  }

  const stats = [
    { icon: Armchair, label: t(locale, "Ҷой дар зал", "Мест в зале", "Total seats"), value: hall.rows * hall.seatsPerRow },
    { icon: Layers3, label: t(locale, "Қатор", "Рядов", "Rows"), value: hall.rows },
    { icon: Rows3, label: t(locale, "Ҷой дар ҳар қатор", "Мест в ряду", "Seats per row"), value: hall.seatsPerRow },
  ];

  return (
    <main className="mx-auto w-full max-w-[1360px] px-5 pt-6 pb-16 sm:px-8 sm:pt-7 lg:px-12 lg:pb-20">
      <Link href="/#zalho" className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "mb-3 px-3 text-muted-foreground")}>
        {t(locale, "Ҳамаи залҳо", "Все залы", "All halls")}
      </Link>

      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
        <div>
          <h1 className="text-[clamp(2.75rem,6.5vw,5.4rem)] leading-[0.93] font-semibold tracking-[-0.075em]">{hallLabel(hall, locale)}</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">{hallDescription(hall, locale)}</p>
        </div>
        <Link href="/#afisha" className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full px-5 text-sm font-semibold")}>
          <Ticket aria-hidden="true" />
          {t(locale, "Интихоби намоиш", "Выбрать сеанс", "Browse showtimes")}
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(225px,270px)] lg:items-start">
        <HallScene key={hall.id} hall={hall} />
        <Card className="rounded-2xl border border-border bg-card py-0 ring-0">
          <CardContent className="px-5 py-4 sm:px-6 sm:py-5">
            <dl className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:grid-cols-1 lg:divide-x-0 lg:divide-y">
              {stats.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 py-3.5 sm:flex-col sm:justify-center sm:gap-2 sm:px-3 sm:text-center lg:flex-row lg:justify-start lg:px-0 lg:text-start">
                  <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/22 bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="mt-0.5 text-2xl leading-none font-semibold tracking-tight tabular-nums">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <p className="border-t border-border pt-3 text-sm text-muted-foreground">
              {t(locale, "Нақшаи намунавии зал.", "Иллюстративная схема зала.", "Illustrative seating layout.")}
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
