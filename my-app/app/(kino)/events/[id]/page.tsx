import { randomUUID } from "node:crypto";
import { CalendarDays, Clock3, Film, Info, Music2, Play, Sparkles, Ticket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/kino/booking-form";
import { EventTrailer } from "@/components/kino/event-trailer";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getEvent, isDemoMode, KinoApiError } from "@/lib/kino/api";
import { eventDescription } from "@/lib/kino/catalog-copy";
import { concertPhotoCredit, eventTrailer } from "@/lib/kino/event-media";
import { categoryLabel, formatPrice, formatShowDay, formatTime } from "@/lib/kino/format";
import { getLocale } from "@/lib/kino/get-locale";
import { t, type Locale } from "@/lib/kino/i18n";
import type { Event, Showing } from "@/lib/kino/types";
import { cn } from "@/lib/utils";
import { bookTickets } from "./actions";

const categoryIcons = { movie: Film, concert: Music2, animation: Sparkles };

export default async function EventPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ show?: string | string[] }>;
}) {
  const [{ id }, { show: showQuery }, locale] = await Promise.all([params, searchParams, getLocale()]);
  const requestedShowId = typeof showQuery === "string" ? showQuery : undefined;
  let event: Event;

  try {
    event = await getEvent(id);
  } catch (error) {
    if (error instanceof KinoApiError && error.status === 404) notFound();

    return (
      <main className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
        <ScheduleLink locale={locale} />
        <Alert className="mt-6 max-w-xl p-5">
          <AlertTitle>{t(locale, "Намоишро бор карда натавонистем", "Не удалось загрузить событие", "This event failed to load")}</AlertTitle>
          <AlertDescription>{t(locale, "Баъдтар саҳифаро аз нав боз кунед.", "Попробуйте обновить страницу позже.", "Try reloading the page later.")}</AlertDescription>
        </Alert>
      </main>
    );
  }

  const now = new Date().getTime();
  const shows = event.shows.filter((show) => Date.parse(show.startsAt) > now);
  const initial = shows.find((show) => show.id === requestedShowId);
  const preview = initial ?? shows.find((show) => show.offers.some((offer) => offer.remaining > 0)) ?? shows[0];
  const ArtworkIcon = categoryIcons[event.category];
  const videoId = eventTrailer(event);
  const credit = concertPhotoCredit(event);
  const demoMode = isDemoMode();

  return (
    <main className="w-full pb-20">
      <section className="relative isolate border-b border-white/10 bg-[#111d33]" aria-labelledby="event-title">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_5%,#184352_0%,transparent_58%),radial-gradient(ellipse_at_88%_50%,#292f5f_0%,transparent_62%)]" />
        <div className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 sm:py-10 lg:px-12 lg:pb-14">
          <ScheduleLink locale={locale} />
          <div className="mt-5 grid items-center gap-6 sm:mt-7 sm:gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-10">
            <div className="min-w-0">
              {videoId && (
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Play aria-hidden="true" className="size-4 text-primary" />
                    {t(locale, "Трейлери расмӣ", "Официальный трейлер", "Official trailer")}
                  </p>
                  <Link href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    {t(locale, "Кушодан дар YouTube", "Открыть на YouTube", "Watch on YouTube")}
                  </Link>
                </div>
              )}
              <div className="relative isolate aspect-video overflow-hidden rounded-2xl border border-white/15 bg-[#070d17] shadow-[0_24px_74px_-34px_#6693dc50]">
                {videoId ? (
                  <EventTrailer
                    key={videoId}
                    videoId={videoId}
                    artwork={event.artwork}
                    language={locale === "ru" ? "ru" : "en"}
                    title={`${t(locale, "Трейлери расмӣ", "Официальный трейлер", "Official trailer")} — ${event.title}`}
                    playLabel={t(locale, "Дидани трейлер", "Смотреть трейлер", "Play trailer")}
                  />
                ) : event.artwork ? (
                  <Image src={event.artwork} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" unoptimized preload className="object-cover object-[center_36%]" />
                ) : (
                  <div aria-hidden="true" className="grid h-full place-items-center bg-[radial-gradient(circle_at_50%_40%,#234862,#101b31_72%)]">
                    <ArtworkIcon className="size-18 text-primary/80" strokeWidth={1} />
                  </div>
                )}
              </div>
              {credit && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {t(locale, "Акс", "Фото", "Photo")}{" "}{credit.author ? `${credit.author} · ` : ""}
                  <Link href={credit.source} className="underline underline-offset-2">Wikimedia Commons</Link>{" · "}
                  <Link href={credit.licenseUrl} className="underline underline-offset-2">{credit.license}</Link>
                </p>
              )}
            </div>

            <div className="min-w-0">
              <Badge variant="outline" className="h-8 rounded-full border-primary/45 bg-primary/12 px-3.5 text-sm text-primary">
                <ArtworkIcon aria-hidden="true" /> {categoryLabel(event.category, locale)}
              </Badge>
              <h1 id="event-title" className="mt-4 text-[clamp(2.45rem,4.5vw,5rem)] leading-[0.95] font-black tracking-[-0.075em] wrap-break-word sm:mt-5">
                {event.title}
              </h1>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-foreground/85">
                <span className="inline-flex items-center gap-2">
                  <Clock3 aria-hidden="true" className="size-4 text-primary" />
                  {event.duration} {t(locale, "дақиқа", "мин.", "min")}
                </span>
                {shows.length > 0 && (
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays aria-hidden="true" className="size-4 text-primary" />
                    {t(locale, `Сеансҳои оянда · ${shows.length}`, `Ближайшие сеансы · ${shows.length}`, `Upcoming screenings · ${shows.length}`)}
                  </span>
                )}
              </div>
              <p className="mt-4 max-w-[50ch] text-base leading-relaxed text-muted-foreground sm:mt-5">{eventDescription(event, locale)}</p>
              {preview && <ScreeningPass show={preview} locale={locale} />}
            </div>
          </div>
        </div>
      </section>

      <section id="bron" className="mx-auto w-full max-w-[1440px] scroll-mt-5 px-5 pt-10 sm:px-8 sm:pt-14 lg:px-12" aria-labelledby="booking-title">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5 sm:mb-8">
          <h2 id="booking-title" className="text-4xl leading-none font-black tracking-[-0.065em] sm:text-5xl">
            {t(locale, "Брон кардани билет", "Забронировать билет", "Book tickets")}
          </h2>
          {demoMode && (
            <p className="flex max-w-[30rem] items-start gap-2 rounded-lg border border-primary/15 bg-primary/5 px-3.5 py-2.5 text-sm text-muted-foreground">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              {t(locale, "Сеансҳо ва нархҳо намунавӣ мебошанд. Фармоиш санҷишӣ аст.", "Расписание и цены демонстрационные. Бронирование тестовое.", "Showtimes and prices are for demonstration. This is a test booking.")}
            </p>
          )}
        </div>
        <BookingForm
          key={`${event.id}:${requestedShowId ?? ""}`}
          category={event.category}
          shows={shows}
          initialShowId={initial?.id}
          demoMode={demoMode}
          initialAttemptId={randomUUID()}
          bookingAction={bookTickets.bind(null, event.id)}
        />
      </section>
    </main>
  );
}

function ScreeningPass({ show, locale }: { show: Showing; locale: Locale }) {
  const prices = show.offers.filter((offer) => offer.remaining > 0).map((offer) => offer.price);
  const price = prices.length ? formatPrice(Math.min(...prices), locale) : null;

  return (
    <Card className="mt-6 gap-0 rounded-2xl border border-primary/25 bg-[#132139] py-0 ring-0">
      <CardContent className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 sm:p-5">
        <div>
          <p className="text-sm font-semibold text-primary">{t(locale, "Сеанс", "Сеанс", "Showtime")}</p>
          <time dateTime={show.startsAt} className="mt-1 block text-sm text-foreground/85">{formatShowDay(show.startsAt, locale)}</time>
        </div>
        <p className="text-3xl leading-none font-extrabold tracking-tight tabular-nums">{formatTime(show.startsAt, locale)}</p>
        <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-primary/27 pt-3">
          <p className="text-sm font-semibold text-primary">
            {price ? t(locale, `Аз ${price}`, `От ${price}`, `From ${price}`) : t(locale, "Билет дастрас нест", "Билетов нет", "No tickets available")}
          </p>
          <Link href="#bron" className={cn(buttonVariants({ size: "lg" }), "min-h-10 gap-2 rounded-full px-3.5 font-bold")}>
            <Ticket aria-hidden="true" />
            {price ? t(locale, "Интихоби билет", "Выбрать билет", "Choose tickets") : t(locale, "Дидани сеансҳо", "Смотреть сеансы", "See showtimes")}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function ScheduleLink({ locale }: { locale: Locale }) {
  return (
    <Link href="/#afisha" className="inline-flex min-h-8 items-center gap-2 rounded-sm text-sm font-medium text-foreground/75 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
      <Film aria-hidden="true" className="size-4 text-primary" /> {t(locale, "Афиша", "Афиша", "What's on")}
    </Link>
  );
}
