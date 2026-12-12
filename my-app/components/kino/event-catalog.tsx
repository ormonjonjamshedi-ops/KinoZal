"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Armchair, CalendarDays, ChevronLeft, ChevronRight, Clapperboard, Clock4, LayoutGrid, Music2, Pause, Play, Search, Sparkles, Ticket } from "lucide-react";
import { useLocale } from "@/components/kino/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { eventDescription } from "@/lib/kino/catalog-copy";
import { categoryLabel, dateKey, formatPrice, formatShowDay, formatTime, tierLabel } from "@/lib/kino/format";
import { t } from "@/lib/kino/i18n";
import type { Category, Event } from "@/lib/kino/types";
import { categories, tiers } from "@/lib/kino/types";

const filters = [
  { value: "all", icon: LayoutGrid },
  { value: "movie", icon: Clapperboard },
  { value: "concert", icon: Music2 },
  { value: "animation", icon: Sparkles },
] as const;

const stripLabels = {
  movie: ["Кино", "Фильмы", "Films"],
  concert: ["Консертҳо", "Концерты", "Concerts"],
  animation: ["Мултфилмҳо", "Мультфильмы", "Animation"],
} as const;

function EventCard({ event }: { event: Event }) {
  const locale = useLocale();
  const { shows } = event;
  const nearest = shows.find((show) => show.offers.some((offer) => offer.remaining > 0)) ?? shows[0];
  const nearestDay = nearest ? dateKey(nearest.startsAt) : undefined;
  const dayShows = shows.filter((show) => dateKey(show.startsAt) === nearestDay);
  const offers = dayShows.flatMap((show) => show.offers);
  const availableOffers = offers.filter((offer) => offer.remaining > 0);
  const hallTiers = tiers.filter((tier) => offers.some((offer) => offer.hall.tier === tier));
  const price = availableOffers.length ? Math.min(...availableOffers.map((offer) => offer.price)) : undefined;
  const href = `/events/${encodeURIComponent(event.id)}${nearest ? `?show=${encodeURIComponent(nearest.id)}` : ""}`;
  const hasArtwork = Boolean(event.artwork);

  return (
    <Link
      href={href}
      prefetch={false}
      aria-labelledby={`event-title-${event.id}`}
      className="group/event block h-full rounded-3xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
    >
      <Card className="h-full gap-0 rounded-3xl border border-border bg-card py-0 ring-0 transition-colors group-hover/event:border-primary/50">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {hasArtwork ? (
            <Image
              src={event.artwork}
              alt=""
              fill
              sizes="(min-width: 1360px) 366px, (min-width: 1024px) 29vw, (min-width: 640px) 46vw, 83vw"
              unoptimized={event.artwork.startsWith("https://")}
              className="object-cover object-[center_35%] transition-transform duration-500 motion-safe:group-hover/event:scale-105"
            />
          ) : (
            <div aria-hidden="true" className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_66%_35%,#684046,#211a2b_72%)] text-primary/80">
              <span className="grid size-24 place-items-center rounded-full border border-primary/35 ring-12 ring-white/5">
                {event.category === "concert" ? <Music2 className="size-11" strokeWidth={1} /> : <Clapperboard className="size-11" strokeWidth={1} />}
              </span>
            </div>
          )}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-black/45 to-transparent" />
          <Badge variant="outline" className="absolute top-3.5 left-3.5 h-7 rounded-full border-white/25 bg-black/65 px-3 font-medium text-white backdrop-blur-sm">
            {categoryLabel(event.category, locale)}
          </Badge>
        </div>
        <CardContent className="flex flex-1 flex-col px-4 py-4 sm:px-5">
          <h4 id={`event-title-${event.id}`} className="text-[1.3rem] leading-tight font-semibold tracking-[-0.045em] text-pretty group-hover/event:text-primary">
            {event.title}
          </h4>
          {nearest ? (
            <div className="mt-3 space-y-2 text-sm text-muted-foreground [&_svg]:text-primary/75">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
                  {formatShowDay(nearest.startsAt, locale)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock4 aria-hidden="true" className="size-4 shrink-0" />
                  {dayShows.map((show) => formatTime(show.startsAt)).join(" · ")}
                </span>
              </div>
              <p className="flex items-center gap-1.5">
                <Armchair aria-hidden="true" className="size-4 shrink-0" />
                {hallTiers.map((tier) => tierLabel(tier, locale)).join(" · ")}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">{t(locale, "Намоиши нав дар нақша нест.", "Новых сеансов нет.", "No upcoming showtimes.")}</p>
          )}
        </CardContent>
        <div className="relative flex min-h-15 items-center justify-between gap-3 border-t border-dashed border-primary/25 px-4 py-2.5 before:absolute before:top-0 before:-left-2 before:size-4 before:-translate-y-1/2 before:rounded-full before:bg-background after:absolute after:top-0 after:-right-2 after:size-4 after:-translate-y-1/2 after:rounded-full after:bg-background sm:px-5">
          {price !== undefined ? (
            <p className="text-sm text-muted-foreground">{t(locale, "Аз", "От", "From")} <strong className="font-semibold text-primary">{formatPrice(price, locale)}</strong></p>
          ) : (
            <p className="text-sm text-muted-foreground">{t(locale, "Билет дастрас нест", "Билетов нет", "Tickets unavailable")}</p>
          )}
          <span className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-2.5 text-sm font-medium text-primary transition-colors group-hover/event:bg-primary group-hover/event:text-primary-foreground">
            <Ticket aria-hidden="true" className="size-4" />
            {price !== undefined ? t(locale, "Билетҳо", "Билеты", "Tickets") : t(locale, "Маълумот", "Подробнее", "Details")}
          </span>
        </div>
      </Card>
    </Link>
  );
}

const motionPreference = "(prefers-reduced-motion: reduce)";
const scrollTolerance = 2;
const autoplayInterval = 3600;

function watchMotionPreference(onChange: () => void) {
  const media = window.matchMedia(motionPreference);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function moveStrip(element: HTMLUListElement, direction: -1 | 1, reducedMotion: boolean, wrap = false) {
  const { scrollLeft, scrollWidth, clientWidth } = element;
  const end = scrollWidth - clientWidth;
  const trackLeft = element.getBoundingClientRect().left;
  const stops = Array.from(element.children, (card) => {
    const position = card.getBoundingClientRect().left - trackLeft + scrollLeft;
    return Math.min(position, end);
  });
  const next = direction === 1
    ? stops.find((stop) => stop > scrollLeft + scrollTolerance)
    : stops.findLast((stop) => stop < scrollLeft - scrollTolerance);

  if (next !== undefined) element.scrollTo({ left: next, behavior: reducedMotion ? "instant" : "smooth" });
  else if (wrap) element.scrollTo({ left: 0, behavior: "instant" });
}

function EventStrip({ category, events }: { category: Category; events: Event[] }) {
  const locale = useLocale();
  const track = useRef<HTMLUListElement>(null);
  const lastManualInput = useRef(-Infinity);
  const [{ overflowing, atStart, atEnd }, setScrollState] = useState({ overflowing: false, atStart: true, atEnd: true });
  const [playPreference, setPlayPreference] = useState<boolean | null>(null);
  const reducedMotion = useSyncExternalStore(watchMotionPreference, () => window.matchMedia(motionPreference).matches, () => false);
  const playing = playPreference ?? !reducedMotion;
  const [tgLabel, ruLabel, enLabel] = stripLabels[category];
  const label = t(locale, tgLabel, ruLabel, enLabel);
  const trackId = `${category}-screenings`;

  const updateScrollState = useCallback(() => {
    const element = track.current;
    if (!element) return;
    const end = element.scrollWidth - element.clientWidth;
    const next = {
      overflowing: end > scrollTolerance,
      atStart: element.scrollLeft <= scrollTolerance,
      atEnd: end - element.scrollLeft <= scrollTolerance,
    };
    setScrollState((previous) => previous.overflowing === next.overflowing && previous.atStart === next.atStart && previous.atEnd === next.atEnd ? previous : next);
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(element);
    return () => observer.disconnect();
  }, [events.length, updateScrollState]);

  useEffect(() => {
    const element = track.current;
    if (!element || !playing || !overflowing) return;
    let onScreen = false;
    const canHover = window.matchMedia("(hover: hover)");
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.intersectionRatio >= 0.35;
    }, { threshold: 0.35 });
    observer.observe(element);

    const timer = window.setInterval(() => {
      if (!onScreen || document.hidden || element.matches(":focus-within, :active") || (canHover.matches && element.matches(":hover"))) return;
      if (performance.now() - lastManualInput.current < autoplayInterval) return;
      moveStrip(element, 1, reducedMotion, true);
    }, autoplayInterval);

    return () => {
      window.clearInterval(timer);
      observer.disconnect();
    };
  }, [overflowing, playing, reducedMotion]);

  function noteManualInput() {
    lastManualInput.current = performance.now();
  }

  function moveManually(direction: -1 | 1) {
    const element = track.current;
    if (!element) return;
    noteManualInput();
    moveStrip(element, direction, reducedMotion);
  }

  function handleTrackKeys(event: KeyboardEvent<HTMLUListElement>) {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    moveManually(event.key === "ArrowLeft" ? -1 : 1);
  }

  function togglePlayback() {
    const element = track.current;
    if (playing && element) element.scrollTo({ left: element.scrollLeft, behavior: "instant" });
    setPlayPreference(!playing);
  }

  return (
    <section aria-labelledby={`${trackId}-title`} className="min-w-0">
      <div className="mb-4 flex items-center justify-between gap-3 border-t border-border pt-5 sm:mb-5 sm:pt-6">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 id={`${trackId}-title`} className="text-3xl leading-none font-black tracking-[-0.05em] sm:text-4xl">{label}</h3>
          <span className="text-xs font-medium tabular-nums text-muted-foreground sm:text-sm">{t(locale, `${events.length} намоиш`, `Событий: ${events.length}`, `${events.length} ${events.length === 1 ? "event" : "events"}`)}</span>
        </div>
        {overflowing && (
          <div className="flex shrink-0 gap-0.5 rounded-full border border-border bg-card/70 p-1" role="group" aria-label={`${label}: ${t(locale, "идораи карусел", "управление каруселью", "carousel controls")}`}>
            <Button type="button" size="icon" variant="ghost" aria-controls={trackId} aria-label={`${label}: ${t(locale, "намоиши пешин", "назад", "previous event")}`} aria-disabled={atStart} className="rounded-full aria-disabled:opacity-40 sm:size-9" onClick={() => moveManually(-1)}>
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button type="button" size="icon" variant="ghost" aria-controls={trackId} aria-label={`${label}: ${playing ? t(locale, "таваққуфи ҳаракат", "пауза", "pause") : t(locale, "идомаи ҳаракат", "продолжить", "resume")}`} className="rounded-full text-primary sm:size-9" onClick={togglePlayback}>
              {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </Button>
            <Button type="button" size="icon" variant="ghost" aria-controls={trackId} aria-label={`${label}: ${t(locale, "намоиши баъдӣ", "вперёд", "next event")}`} aria-disabled={atEnd} className="rounded-full aria-disabled:opacity-40 sm:size-9" onClick={() => moveManually(1)}>
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
      <ul
        id={trackId}
        ref={track}
        tabIndex={overflowing ? 0 : undefined}
        aria-labelledby={`${trackId}-title`}
        onScroll={updateScrollState}
        onKeyDown={handleTrackKeys}
        onWheel={noteManualInput}
        onPointerDown={noteManualInput}
        onPointerUp={noteManualInput}
        onPointerCancel={noteManualInput}
        className="grid snap-x snap-mandatory auto-cols-[83%] grid-flow-col gap-4 overflow-x-auto overscroll-x-contain rounded-3xl pt-1 pb-3 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:auto-cols-[46%] lg:auto-cols-[29%] lg:gap-5"
      >
        {events.map((event) => <li key={event.id} className="min-w-0 snap-start"><EventCard event={event} /></li>)}
      </ul>
    </section>
  );
}

export function EventCatalog({ events }: { events: Event[] }) {
  const locale = useLocale();
  const [category, setCategory] = useState<Category | "all">("all");
  const [day, setDay] = useState("all");
  const [search, setSearch] = useState("");
  const searchWords = search.normalize("NFKC").toLowerCase().trim().split(/\s+/).filter(Boolean);
  const searchKey = searchWords.join(" ");
  const dates = new Map<string, string>();
  for (const event of events) {
    for (const show of event.shows) {
      dates.set(dateKey(show.startsAt), formatShowDay(show.startsAt, locale));
    }
  }
  const results: Event[] = [];
  for (const event of events) {
    if (category !== "all" && event.category !== category) continue;
    const searchableText = `${event.title} ${event.description} ${eventDescription(event, locale)}`.normalize("NFKC").toLowerCase();
    if (!searchWords.every((word) => searchableText.includes(word))) continue;

    if (day === "all") {
      results.push(event);
      continue;
    }
    const shows = event.shows.filter((show) => dateKey(show.startsAt) === day);
    if (shows.length > 0) results.push({ ...event, shows });
  }

  return (
    <section id="afisha" aria-labelledby="afisha-title" className="min-w-0 scroll-mt-5">
      <h2 id="afisha-title" className="mb-5 text-5xl leading-none font-black tracking-[-0.065em] sm:mb-7 sm:text-7xl">{t(locale, "Афиша", "Афиша", "What’s on")}</h2>
      {events.length > 0 && (
        <Card className="mb-6 gap-0 rounded-3xl border border-border bg-card/80 py-0 ring-0 sm:mb-8">
          <CardContent className="flex flex-col gap-3 p-2.5 sm:p-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
            <div role="group" aria-label={t(locale, "Намуди намоиш", "Тип события", "Event type")} className="order-2 flex flex-wrap gap-1 lg:order-1">
              {filters.map(({ value, icon: Icon }) => (
                <Button
                  key={value}
                  type="button"
                  variant={category === value ? "default" : "ghost"}
                  aria-pressed={category === value}
                  className="h-10 gap-1.5 rounded-xl px-2.5 text-xs sm:gap-2 sm:px-3 sm:text-sm"
                  onClick={() => setCategory(value)}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  {value === "all" ? t(locale, "Ҳама", "Все", "All") : categoryLabel(value, locale)}
                </Button>
              ))}
            </div>
            <div className="order-1 grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] lg:order-2 lg:w-auto xl:w-[27rem]">
              <div className="relative min-w-0">
                <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-primary/80" />
                <Input type="search" aria-label={t(locale, "Ҷустуҷӯи намоиш", "Поиск событий", "Search events")} placeholder={t(locale, "Номи намоишро ҷӯед", "Поиск по названию", "Search by title")} value={search} onChange={(event) => setSearch(event.currentTarget.value)} className="h-10 rounded-xl pl-10" />
              </div>
              <div className="relative min-w-0">
                <CalendarDays aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-primary/80" />
                <NativeSelect aria-label={t(locale, "Рӯзи намоиш", "Дата события", "Event date")} value={day} onChange={(event) => setDay(event.currentTarget.value)} className="w-full [&>select]:h-10 [&>select]:min-w-0 [&>select]:rounded-xl [&>select]:pl-10 [&>select]:text-foreground sm:[&>select]:min-w-35">
                  <NativeSelectOption value="all">{t(locale, "Ҳамаи рӯзҳо", "Все даты", "All dates")}</NativeSelectOption>
                  {[...dates].sort(([first], [second]) => first.localeCompare(second)).map(([key, label]) => (
                    <NativeSelectOption key={key} value={key}>{label}</NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      <p role="status" className="sr-only">{t(locale, `${results.length} намоиш ёфт шуд.`, `Найдено событий: ${results.length}.`, `${results.length} ${results.length === 1 ? "event" : "events"} found.`)}</p>
      {results.length ? (
        <div className="grid min-w-0 gap-8 sm:gap-12">
          {categories.map((value) => {
            const categoryEvents = results.filter((event) => event.category === value);
            return categoryEvents.length > 0 && <EventStrip key={`${value}:${day}:${searchKey}`} category={value} events={categoryEvents} />;
          })}
        </div>
      ) : (
        <Card className="items-center gap-3 border border-dashed border-border px-5 py-11 text-center ring-0">
          <Clapperboard aria-hidden="true" className="size-6 text-muted-foreground" />
          <p className="text-base text-muted-foreground">{events.length ? t(locale, "Барои ин интихоб намоише ёфт нашуд.", "Событий по вашему запросу нет.", "No events match your filters.") : t(locale, "Дар афиша ҳоло намоише нест.", "Сейчас в афише нет событий.", "No events are currently scheduled.")}</p>
          {events.length > 0 && <Button variant="outline" onClick={() => { setCategory("all"); setDay("all"); setSearch(""); }}>{t(locale, "Намоиши ҳамаи барномаҳо", "Показать все события", "Show all events")}</Button>}
        </Card>
      )}
    </section>
  );
}
