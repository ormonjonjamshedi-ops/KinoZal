"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Armchair, CalendarDays, Check, ChevronDown, CircleAlert, Clock, Film, Pencil, Plus, Ticket, Tickets, Trash2 } from "lucide-react";

import { deleteEvent } from "@/app/(kino)/admin/actions";
import { AccountLayout } from "@/components/kino/account-layout";
import { useLocale } from "@/components/kino/locale-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { categoryLabel, formatDateTime, formatPrice, hallLabel, tierLabel } from "@/lib/kino/format";
import { t } from "@/lib/kino/i18n";
import { categories, tiers, type Dashboard, type Event } from "@/lib/kino/types";
import { cn } from "@/lib/utils";

import { EventEditor } from "./event-editor";

const localNumbers = new Intl.NumberFormat("ru-RU");
const englishNumbers = new Intl.NumberFormat("en-GB");

type EventSummary = Pick<Event, "id" | "title">;

function EventDetails({ event, asOf }: { event: Event; asOf: number }) {
  const locale = useLocale();
  return (
    <details className="group border-t sm:col-span-full">
      <summary className="flex w-fit cursor-pointer list-none items-center gap-2 py-3 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:rounded focus-visible:outline focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
        {t(locale, "Тафсилоти намоиш", "Детали события", "Event details")}
      </summary>
      <div className="grid gap-4 pb-4">
        <p className="max-w-2xl whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{event.description}</p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {event.shows.map((show) => {
            const past = Date.parse(show.startsAt) <= asOf;

            return (
              <Card key={show.id} size="sm" className="gap-2 border border-border bg-background/70 ring-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays aria-hidden="true" className="size-4 text-primary" />
                    <time dateTime={show.startsAt}>{formatDateTime(show.startsAt, locale)}</time>
                  </CardTitle>
                  {past && <CardDescription>{t(locale, "Сеанс гузаштааст", "Сеанс завершился", "Showtime ended")}</CardDescription>}
                </CardHeader>
                <CardContent className="grid gap-2">
                  {show.offers.map((offer) => (
                    <div key={offer.hall.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
                      <div>
                        <p className="font-medium">{hallLabel(offer.hall, locale)}</p>
                        <p className="text-muted-foreground">
                          {past
                            ? t(locale, `${offer.capacity - offer.remaining} аз ${offer.capacity} билет фармоиш шуд`, `Забронировано: ${offer.capacity - offer.remaining} из ${offer.capacity}`, `${offer.capacity - offer.remaining} of ${offer.capacity} tickets booked`)
                            : t(locale, `${offer.remaining} аз ${offer.capacity} билет дастрас`, `В наличии: ${offer.remaining} из ${offer.capacity}`, `${offer.remaining} of ${offer.capacity} tickets available`)}
                        </p>
                      </div>
                      <span className="font-medium">{formatPrice(offer.price, locale)}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </details>
  );
}

export function AdminDashboard({ dashboard, asOf }: { dashboard: Dashboard; asOf: string }) {
  const locale = useLocale();
  const numberFormat = locale === "en" ? englishNumbers : localNumbers;
  const { events, totals, halls, expiredEvents = [] } = dashboard;
  const snapshot = Date.parse(asOf);
  const [editing, setEditing] = useState<Event | "new" | null>(null);
  const [removing, setRemoving] = useState<EventSummary | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  const router = useRouter();

  useEffect(() => {
    if (editing || removing) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [editing, removing, router]);

  const stats = [
    { label: t(locale, "Намоишҳо", "События", "Events"), value: totals.eventCount, icon: Film },
    { label: t(locale, "Сеансҳо", "Сеансы", "Showtimes"), value: totals.showCount, icon: CalendarDays },
    { label: t(locale, "Билетҳои боқимонда", "Осталось билетов", "Tickets left"), value: totals.remainingTickets, icon: Tickets, highlight: true },
    { label: t(locale, "Билетҳои фармоишшуда", "Забронировано билетов", "Tickets booked"), value: totals.bookedTickets, icon: Ticket },
  ];

  function openEditor(event: Event | "new") {
    setNotice(null);
    setEditing(event);
  }

  function openDelete(event: EventSummary) {
    setNotice(null);
    setDeleteError(null);
    setRemoving(event);
  }

  function confirmDelete() {
    if (!removing) return;
    const id = removing.id;
    setDeleteError(null);

    startDelete(async () => {
      try {
        const result = await deleteEvent(id);
        if (result.ok) {
          setRemoving(null);
          setNotice(t(locale, "Намоиш нест карда шуд.", "Событие удалено.", "Event deleted."));
        } else {
          setDeleteError(result.message);
        }
      } catch {
        setDeleteError(t(locale, "Нест кардани намоиш муяссар нашуд. Боз кӯшиш кунед.", "Не удалось удалить событие. Попробуйте снова.", "Couldn’t delete the event. Try again."));
      }
    });
  }

  return (
    <AccountLayout role="admin" title={t(locale, "Панели админ", "Панель администратора", "Admin dashboard")}>
      {expiredEvents.length > 0 && (
        <Alert className="gap-2 border-amber-400/30 bg-amber-400/8 p-4">
          <Clock aria-hidden="true" className="text-amber-300" />
          <AlertTitle className="text-base">{t(locale, "Намоишҳои анҷомёфта", "Завершённые события", "Past events")}</AlertTitle>
          <AlertDescription>{t(locale, "Сеансҳои ин намоишҳо ба охир расиданд. Метавонед онҳоро аз ҷадвал хориҷ кунед.", "Сеансы завершились. События можно убрать из расписания.", "These showtimes have ended. You can remove the events from the schedule.")}</AlertDescription>
          <ul className="col-start-2 divide-y divide-amber-400/20">
            {expiredEvents.map((event) => (
              <li key={event.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-1 last:pb-0">
                <div className="grid gap-0.5">
                  <span className="font-semibold">{event.title}</span>
                  <span className="text-muted-foreground">{t(locale, "Сеанси охирин", "Последний сеанс", "Last showtime")} · <time dateTime={event.lastShowAt}>{formatDateTime(event.lastShowAt, locale)}</time></span>
                </div>
                <Button type="button" variant="destructive" className="h-9" aria-label={`${t(locale, "Нест кардани намоиши анҷомёфтаи", "Удалить завершённое событие", "Delete past event")} «${event.title}»`} onClick={() => openDelete(event)}>
                  <Trash2 aria-hidden="true" /> {t(locale, "Нест кардан", "Удалить", "Delete")}
                </Button>
              </li>
            ))}
          </ul>
        </Alert>
      )}

      <section aria-label={t(locale, "Омор", "Статистика", "Statistics")} className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {stats.map(({ icon: Icon, label, value, highlight }) => (
          <Card key={label} className={cn("h-full gap-0 rounded-2xl border border-border py-0 ring-0", highlight && "border-primary/30 bg-primary/8")}>
            <CardHeader className="h-full content-between gap-3 p-4 sm:p-6">
              <Icon aria-hidden="true" className="size-5 text-primary" />
              <CardDescription className="font-medium">{label}</CardDescription>
              <CardTitle className={cn("text-3xl leading-none font-bold tracking-tight tabular-nums sm:text-[2.5rem]", highlight && "text-primary")}>{numberFormat.format(value)}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="min-w-0 gap-3 border border-border ring-0 [--card-spacing:--spacing(6)]">
          <CardHeader>
            <Film aria-hidden="true" className="mb-2 size-6 text-primary" />
            <h2 className="text-2xl font-bold tracking-tight">{t(locale, "Навъҳои намоиш", "Типы событий", "Event types")}</h2>
          </CardHeader>
          <CardContent className="grid">
            {categories.map((category) => (
              <div key={category} className="flex items-center justify-between gap-3 border-t py-3 first:border-0 first:pt-0 last:pb-0">
                <span>{categoryLabel(category, locale)}</span>
                <Badge variant="outline" className="min-w-8 border-primary/25 bg-primary/8 px-2 py-0.5 text-sm text-primary tabular-nums">{numberFormat.format(totals.byCategory[category])}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="min-w-0 gap-3 border border-border ring-0 [--card-spacing:--spacing(6)]">
          <CardHeader>
            <Armchair aria-hidden="true" className="mb-2 size-6 text-primary" />
            <h2 className="text-2xl font-bold tracking-tight">{t(locale, "Залҳо", "Залы", "Halls")}</h2>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col" className="pl-0">{t(locale, "Навъ", "Тип", "Type")}</TableHead>
                  <TableHead scope="col" className="text-right whitespace-normal">{t(locale, "Шумораи зал", "Количество залов", "Number of halls")}</TableHead>
                  <TableHead scope="col" className="pr-0 text-right whitespace-normal">{t(locale, "Билетҳои боқимонда", "Осталось билетов", "Tickets left")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tiers.map((tier) => (
                  <TableRow key={tier} className="border-border/75">
                    <TableCell className="pl-0 font-medium">{tierLabel(tier, locale)}</TableCell>
                    <TableCell className="text-right tabular-nums">{numberFormat.format(totals.byTier[tier].halls)}</TableCell>
                    <TableCell className="pr-0 text-right tabular-nums">{numberFormat.format(totals.byTier[tier].remaining)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <section className="grid gap-4 border-t border-border pt-6 sm:pt-8" aria-labelledby="manage-events">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="manage-events" className="text-[2rem] leading-tight font-bold tracking-[-0.045em] sm:text-4xl">{t(locale, "Ҷадвали намоишҳо", "Расписание событий", "Event schedule")}</h2>
          <Button size="lg" className="h-11 rounded-full px-5" onClick={() => openEditor("new")}>
            <Plus aria-hidden="true" />
            {t(locale, "Иловаи намоиш", "Добавить событие", "Add event")}
          </Button>
        </div>

        {notice && (
          <Alert role="status" className="border-primary/25">
            <Check aria-hidden="true" className="text-primary" />
            <AlertDescription>{notice}</AlertDescription>
          </Alert>
        )}

        {events.length === 0 && (
          <Card><CardContent className="text-base text-muted-foreground">{t(locale, "Ҳанӯз намоиш илова нашудааст.", "События пока не добавлены.", "No events have been added yet.")}</CardContent></Card>
        )}

        {events.map((event) => {
          const remaining = event.shows
            .filter((show) => Date.parse(show.startsAt) > snapshot)
            .flatMap((show) => show.offers)
            .reduce((total, offer) => total + offer.remaining, 0);

          return (
            <Card key={event.id} className="gap-0 rounded-2xl border border-border pb-0 ring-0 [--card-spacing:--spacing(5)]">
              <CardContent className="grid gap-x-4 gap-y-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
                <div className="grid gap-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-semibold">{event.title}</h3>
                    <Badge variant="outline" className="border-primary/20 bg-primary/6 text-[0.8125rem] text-primary">{categoryLabel(event.category, locale)}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{t(locale, `${event.duration} дақ. · ${event.shows.length} сеанс`, `${event.duration} мин · Сеансов: ${event.shows.length}`, `${event.duration} min · ${event.shows.length} showtime${event.shows.length === 1 ? "" : "s"}`)}</p>
                </div>
                <div className="text-sm sm:text-right">
                  <span className="font-semibold text-primary tabular-nums">{numberFormat.format(remaining)}</span>{" "}
                  <span className="text-muted-foreground">{t(locale, "билет дастрас", "в наличии", remaining === 1 ? "ticket available" : "tickets available")}</span>
                </div>
                <div className="flex flex-wrap gap-2 sm:justify-end">
                  <Button type="button" variant="outline" className="h-9" aria-label={`${t(locale, "Таҳрири", "Изменить", "Edit")} «${event.title}»`} onClick={() => openEditor(event)}>
                    <Pencil aria-hidden="true" /> {t(locale, "Таҳрир", "Изменить", "Edit")}
                  </Button>
                  <Button type="button" variant="destructive" className="h-9" aria-label={`${t(locale, "Нест кардани", "Удалить", "Delete")} «${event.title}»`} onClick={() => openDelete(event)}>
                    <Trash2 aria-hidden="true" /> {t(locale, "Нест кардан", "Удалить", "Delete")}
                  </Button>
                </div>
                <EventDetails event={event} asOf={snapshot} />
              </CardContent>
            </Card>
          );
        })}
      </section>

      <Dialog open={editing !== null} onOpenChange={(open) => { if (!open) setEditing(null); }}>
        {editing && (
          <DialogContent showCloseButton={false} className="dark kino-theme max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-2xl border border-primary/25 sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle className="text-3xl font-bold tracking-tight">{editing === "new" ? t(locale, "Иловаи намоиш", "Добавить событие", "Add event") : t(locale, "Таҳрири намоиш", "Изменить событие", "Edit event")}</DialogTitle>
              <DialogDescription>{t(locale, "Маълумоти намоиш, сеансҳо ва билетҳоро ворид кунед.", "Укажите данные события, сеансы и билеты.", "Enter event, showtime, and ticket details.")}</DialogDescription>
            </DialogHeader>
            <EventEditor key={editing === "new" ? "new" : editing.id} event={editing === "new" ? undefined : editing} halls={halls} onSaved={() => {
              setNotice(editing === "new" ? t(locale, "Намоиш илова шуд.", "Событие добавлено.", "Event added.") : t(locale, "Тағйирот сабт шуд.", "Изменения сохранены.", "Changes saved."));
              setEditing(null);
            }} />
          </DialogContent>
        )}
      </Dialog>

      <Dialog open={removing !== null} onOpenChange={(open) => { if (!open && !deleting) setRemoving(null); }}>
        {removing && (
          <DialogContent showCloseButton={false} className="dark kino-theme rounded-2xl border border-primary/25 sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold tracking-tight">{t(locale, "Намоиш нест карда шавад?", "Удалить событие?", "Delete this event?")}</DialogTitle>
              <DialogDescription>
                {t(locale, `«${removing.title}» ва сеансҳои он аз ҷадвал хориҷ мешаванд.`, `«${removing.title}» и его сеансы будут удалены из расписания.`, `“${removing.title}” and its showtimes will be removed from the schedule.`)}
                {expiredEvents.some((event) => event.id === removing.id) && t(locale, " Фармоишҳои сабтшуда дар бойгонӣ мемонанд.", " Существующие брони останутся в архиве.", " Existing bookings will stay in the archive.")}
              </DialogDescription>
            </DialogHeader>
            {deleteError && (
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertDescription>{deleteError}</AlertDescription>
              </Alert>
            )}
            <DialogFooter>
              <DialogClose render={<Button variant="outline" disabled={deleting} />}>{t(locale, "Бекор кардан", "Отмена", "Cancel")}</DialogClose>
              <Button type="button" variant="destructive" disabled={deleting} onClick={confirmDelete}>
                {deleting ? t(locale, "Нест шуда истодааст…", "Удаление…", "Deleting…") : t(locale, "Нест кардан", "Удалить", "Delete")}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </AccountLayout>
  );
}
