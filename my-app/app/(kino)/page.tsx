import Image from "next/image";
import Link from "next/link";
import { Armchair, CalendarDays, Clapperboard, Crown, Info, Music2, Sparkles, Ticket, TriangleAlert } from "lucide-react";
import { CinemaReel } from "@/components/kino/cinema-reel";
import { EventCatalog } from "@/components/kino/event-catalog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getEvents, getHalls, isDemoMode } from "@/lib/kino/api";
import { categoryLabel, formatDateTime, hallDescription, hallLabel } from "@/lib/kino/format";
import { getLocale } from "@/lib/kino/get-locale";
import { t, type Locale } from "@/lib/kino/i18n";
import type { Event, Hall } from "@/lib/kino/types";
import { cn } from "@/lib/utils";

const hallStyle = {
  vip: { icon: Crown, tint: "from-[#3d4078] to-[#181c3b] text-[#c8c7ff]" },
  pro: { icon: Sparkles, tint: "from-[#205452] to-[#10282f] text-[#9cecdc]" },
  standard: { icon: Armchair, tint: "from-[#254969] to-[#12253d] text-[#a2d8ff]" },
};

async function loadSchedule(): Promise<{ events: Event[]; offline: boolean }> {
  try {
    const events = await getEvents();
    const now = Date.now();
    const upcoming = events.map((event) => ({
      ...event,
      shows: event.shows.filter((show) => Date.parse(show.startsAt) > now),
    }));
    return { events: upcoming.filter((event) => event.shows.length > 0), offline: false };
  } catch {
    return { events: [], offline: true };
  }
}

function CinemaIntro({ locale, featured }: { locale: Locale; featured?: Event }) {
  return (
    <section aria-labelledby="cinema-title" className="relative isolate overflow-hidden border-b border-white/10 bg-[#102c3a]">
      <CinemaReel
        playLabel={t(locale, "Видеоро оғоз кунед", "Воспроизвести видео", "Play background video")}
        pauseLabel={t(locale, "Видеоро таваққуф кунед", "Приостановить видео", "Pause background video")}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-linear-to-r from-[#081023]/95 from-1% via-[#0f1b35]/50 via-53% to-[#205065]/10" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-[#080f1d] from-1% via-transparent via-55% to-[#080f1d]/38" />

      <div className="mx-auto grid min-h-[620px] max-w-[1440px] items-end gap-8 px-5 pt-18 pb-10 sm:min-h-[650px] sm:px-8 sm:pb-14 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14 lg:px-12 lg:pt-22 xl:min-h-[680px] xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0b1a2a]/65 px-3.5 py-2 text-sm font-semibold text-white/90 backdrop-blur-md">
            <Clapperboard aria-hidden="true" className="size-4 text-primary" />
            {t(locale, "Кино, консерт ва мултфилм", "Фильмы, концерты и мультфильмы", "Films, concerts & animation")}
          </p>
          <h1 id="cinema-title" className="text-[clamp(3.3rem,8.6vw,9rem)] leading-[0.87] font-black tracking-[-0.085em] text-white wrap-break-word">
            <span className="block">{t(locale, "Шоми", "Ваш вечер", "A night")}</span>{" "}
            <span className="mt-1.5 block bg-linear-to-r from-[#a7f2dd] via-[#9edcfb] to-[#b6adff] bg-clip-text pb-[0.1em] text-transparent">
              {t(locale, "кино", "в кино", "at the movies")}
            </span>
          </h1>
          <p className="mt-5 max-w-[36rem] text-[1.04rem] leading-relaxed text-white/80 sm:mt-6 sm:text-lg">
            {t(locale, "Намоишро ёбед, залро дар 3D бинед ва билетатонро брон кунед.", "Выберите сеанс, осмотрите зал в 3D и забронируйте билет.", "Find a show, explore the hall in 3D, and book your tickets.")}
          </p>
          <div className="mt-7 flex flex-wrap gap-3 sm:mt-8">
            <Link href="#afisha" className={cn(buttonVariants({ size: "lg" }), "h-13 gap-2.5 rounded-full px-5 text-base font-bold shadow-[0_16px_55px_#98eadb35] sm:px-6")}>
              <Ticket aria-hidden="true" />
              {t(locale, "Дидани афиша", "Смотреть афишу", "Explore the schedule")}
            </Link>
            <Link href="#zalho" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-13 gap-2.5 rounded-full border-white/25 bg-[#13233d]/60 px-5 text-base text-white backdrop-blur-sm hover:bg-white/10 sm:px-6")}>
              <Armchair aria-hidden="true" />
              {t(locale, "Залҳои 3D", "Залы 3D", "Explore the 3D halls")}
            </Link>
          </div>
        </div>
        {featured && <Spotlight event={featured} locale={locale} />}
      </div>
    </section>
  );
}

function Spotlight({ event, locale }: { event: Event; locale: Locale }) {
  const show = event.shows.find((item) => item.offers.some((offer) => offer.remaining > 0)) ?? event.shows[0];
  const href = `/events/${encodeURIComponent(event.id)}${show ? `?show=${encodeURIComponent(show.id)}` : ""}`;

  return (
    <Link href={href} prefetch={false} className="group/spotlight block w-full max-w-[22rem] rounded-[1.35rem] outline-offset-4">
      <Card className="gap-0 overflow-hidden rounded-[1.35rem] border border-white/20 bg-[#0e1a2c]/88 py-0 ring-0 backdrop-blur-lg transition-colors group-hover/spotlight:border-primary/65">
        <div className="relative aspect-[2.25] overflow-hidden bg-accent">
          {event.artwork ? (
            <Image src={event.artwork} alt="" fill sizes="320px" unoptimized className="object-cover object-center transition-transform duration-500 motion-safe:group-hover/spotlight:scale-105" />
          ) : (
            <div className="grid h-full place-items-center bg-linear-to-br from-[#273b58] to-card">
              <Music2 aria-hidden="true" className="size-10 text-primary" />
            </div>
          )}
          <Badge variant="outline" className="absolute bottom-3 left-3 h-7 rounded-full border-white/25 bg-black/75 px-3 text-xs text-white">
            {categoryLabel(event.category, locale)}
          </Badge>
        </div>
        <CardContent className="flex items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="text-lg leading-tight font-bold tracking-tight">{event.title}</p>
            {show && (
              <time dateTime={show.startsAt} className="mt-1.5 flex items-center gap-1.5 text-sm text-foreground/75">
                <CalendarDays aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
                {formatDateTime(show.startsAt, locale)}
              </time>
            )}
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <Ticket aria-hidden="true" className="size-4" />
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}

function Halls({ halls, locale }: { halls: Hall[]; locale: Locale }) {
  return (
    <section id="zalho" aria-labelledby="halls-title" className="scroll-mt-6 border-t border-border pt-10 sm:pt-14">
      <h2 id="halls-title" className="mb-7 text-4xl leading-none font-black tracking-[-0.065em] sm:mb-9 sm:text-6xl">
        {t(locale, "Залҳои 3D", "Залы в 3D", "The halls in 3D")}
      </h2>
      {!halls.length && <p className="text-muted-foreground">{t(locale, "Маълумоти залҳо ҳоло дастрас нест.", "Информация о залах пока недоступна.", "Hall information is currently unavailable.")}</p>}
      <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
        {halls.map((hall) => {
          const { icon: Icon, tint } = hallStyle[hall.tier];

          return (
            <Link key={hall.id} href={`/halls/${encodeURIComponent(hall.id)}`} className="group/hall block h-full rounded-2xl outline-offset-4">
              <Card className="h-full gap-0 rounded-2xl border border-border py-0 ring-0 transition-colors group-hover/hall:border-primary/55">
                <div aria-hidden="true" className={cn("relative grid h-32 place-items-center overflow-hidden bg-linear-to-br [perspective:400px] sm:h-36", tint)}>
                  <span className="absolute top-3 right-3 rounded-full border border-current/25 px-2.5 py-1 text-xs font-bold">3D</span>
                  <div className="w-[62%] max-w-50 -rotate-3 [transform:rotateX(38deg)_rotateZ(-6deg)]">
                    <div className="mb-2.5 h-1.5 rounded-full bg-current shadow-[0_0_24px_currentColor]" />
                    <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${hall.seatsPerRow}, minmax(0, 1fr))` }}>
                      {Array.from({ length: hall.rows * hall.seatsPerRow }, (_, seat) => (
                        <span key={seat} className="h-1.5 rounded-t-sm bg-current/40 shadow-[0_2px_0_#0005]" />
                      ))}
                    </div>
                  </div>
                </div>
                <CardContent className="flex flex-1 flex-col items-start gap-2.5 p-5 sm:p-6">
                  <h3 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
                    <Icon aria-hidden="true" className="size-5 text-primary" /> {hallLabel(hall, locale)}
                  </h3>
                  <p className="text-base leading-relaxed text-muted-foreground">{hallDescription(hall, locale)}</p>
                  <span className="mt-auto pt-2 text-sm font-semibold text-primary">{t(locale, "Тамошои 3D", "Смотреть в 3D", "View in 3D")}</span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default async function KinoHomePage() {
  const [locale, schedule, hallList] = await Promise.all([
    getLocale(),
    loadSchedule(),
    getHalls().catch(() => []),
  ]);
  const featured = schedule.events.find((event) => event.title === "Avengers: Doomsday") ?? schedule.events[0];

  return (
    <main>
      <CinemaIntro locale={locale} featured={featured} />
      <div className="mx-auto grid w-full max-w-[1440px] gap-14 px-5 pt-8 pb-16 sm:gap-20 sm:px-8 sm:pt-12 sm:pb-22 lg:px-12">
        {isDemoMode() && (
          <p className="-mb-8 flex items-center gap-2 text-sm text-muted-foreground sm:-mb-12">
            <Info aria-hidden="true" className="size-4 shrink-0 text-primary" />
            {t(locale, "Ҷадвал, нархҳо ва фармоишҳо намунавӣ мебошанд.", "Расписание, цены и бронирования демонстрационные.", "Showtimes, prices, and bookings are for demonstration.")}
          </p>
        )}
        {schedule.offline ? (
          <Alert id="afisha" variant="destructive">
            <TriangleAlert aria-hidden="true" />
            <AlertTitle>{t(locale, "Афишаро бор карда натавонистем.", "Не удалось загрузить афишу.", "The schedule failed to load.")}</AlertTitle>
            <AlertDescription>{t(locale, "Саҳифаро баъдтар аз нав кушоед.", "Обновите страницу чуть позже.", "Reload the page in a moment.")}</AlertDescription>
          </Alert>
        ) : <EventCatalog events={schedule.events} />}
        <Halls halls={hallList} locale={locale} />
      </div>
    </main>
  );
}
