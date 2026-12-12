"use client";

import { Armchair, CalendarDays, CircleAlert, CircleCheck, Clock3, Crown, Minus, Plus, Sparkles, Ticket } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import type { BookingState } from "@/app/(kino)/events/[id]/actions";
import { useLocale } from "@/components/kino/locale-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { dateKey, formatDate, formatPrice, formatShowDay, formatTime, formatWeekday, hallDescription, hallLabel, tierLabel } from "@/lib/kino/format";
import { t } from "@/lib/kino/i18n";
import { tiers, type Booking, type Category, type Hall, type Showing, type Tier } from "@/lib/kino/types";
import { cn } from "@/lib/utils";

type BookingAction = (state: BookingState, data: FormData) => Promise<BookingState>;

const initialBookingState: BookingState = { status: "idle" };
const panel = "gap-0 rounded-2xl border border-border py-0 ring-0";
const choice = "h-auto rounded-xl border border-border bg-background/50 text-foreground hover:border-primary/45 hover:bg-primary/8 aria-pressed:border-primary/75 aria-pressed:bg-primary/12 aria-pressed:hover:bg-primary/18 dark:bg-background/50 dark:aria-pressed:bg-primary/12";

const tierIcons = {
  vip: Crown,
  pro: Sparkles,
  standard: Armchair,
} as const;

export function BookingForm({ category, shows, bookingAction, initialAttemptId, initialShowId, demoMode }: {
  category: Category;
  shows: Showing[];
  bookingAction: BookingAction;
  initialAttemptId: string;
  initialShowId?: string;
  demoMode: boolean;
}) {
  const locale = useLocale();
  const [state, submit, pending] = useActionState(bookingAction, initialBookingState);
  const firstShow = shows.find((item) => item.id === initialShowId)
    ?? shows.find((item) => item.offers.some((offer) => offer.remaining > 0))
    ?? shows[0];
  const [selectedShowId, setSelectedShowId] = useState(firstShow?.id);
  const [selectedTier, setSelectedTier] = useState<Tier | undefined>(firstShow?.offers.find((offer) => offer.remaining > 0)?.hall.tier);
  const [quantity, setQuantity] = useState(1);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [attemptPrefix] = useState(initialAttemptId);
  const [attemptNumber, setAttemptNumber] = useState(0);
  const [dismissedBookingId, setDismissedBookingId] = useState<string>();

  const attemptId = `${attemptPrefix}-${attemptNumber}`;
  const receipt = state.status === "confirmed" && state.booking.id !== dismissedBookingId ? state.booking : null;
  const error = state.status === "error" && state.attemptId === attemptId ? state : null;
  const show = shows.find((item) => item.id === selectedShowId) ?? firstShow;

  if (!show) {
    return (
      <div className="max-w-xl space-y-4">
        {receipt && <BookingReceipt booking={receipt} demoMode={demoMode} />}
        {error && <BookingError message={error.message} />}
        <Alert className="rounded-2xl border-border p-5">
          <CalendarDays aria-hidden="true" className="text-primary" />
          <AlertTitle>{t(locale, "Намоиши оянда ҳоло ба нақша гирифта нашудааст", "Предстоящих сеансов пока нет", "No upcoming showtimes")}</AlertTitle>
          <AlertDescription>{t(locale, "Барои санҷидани ҷадвал баъдтар баргардед.", "Проверьте расписание позже.", "Check back later for new showtimes.")}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const selectedOffer = show.offers.find((offer) => offer.hall.tier === selectedTier)
    ?? show.offers.find((offer) => offer.remaining > 0)
    ?? show.offers[0];
  const maxQuantity = Math.min(10, selectedOffer?.remaining ?? 0);
  const orderQuantity = Math.min(quantity, maxQuantity);
  const days = groupShowsByDay(shows);
  const activeDayKey = dateKey(show.startsAt);
  const activeDayShows = days.get(activeDayKey) ?? [show];
  const selectionLocked = pending || Boolean(receipt);

  function startNewAttempt() {
    setAttemptNumber((count) => count + 1);
  }

  function updateQuantity(nextQuantity: number) {
    setQuantity(nextQuantity);
    startNewAttempt();
  }

  function changeQuantity(change: number) {
    updateQuantity(Math.min(Math.max(orderQuantity + change, 1), maxQuantity));
  }

  function selectShow(nextShow: Showing) {
    if (nextShow.id === show?.id) return;
    const matchingTier = nextShow.offers.find((offer) => offer.hall.tier === selectedTier && offer.remaining > 0)?.hall.tier;
    const fallbackTier = nextShow.offers.find((offer) => offer.remaining > 0)?.hall.tier ?? nextShow.offers[0]?.hall.tier;
    setSelectedShowId(nextShow.id);
    setSelectedTier(matchingTier ?? fallbackTier);
    updateQuantity(1);
  }

  return (
    <form action={submit} aria-busy={pending} noValidate className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(350px,0.58fr)] xl:gap-8">
      <input name="showId" type="hidden" value={show.id} />
      <input name="tier" type="hidden" value={selectedOffer?.hall.tier ?? ""} />
      <input name="quantity" type="hidden" value={orderQuantity} />
      <input name="attemptId" type="hidden" value={attemptId} />

      <div className="min-w-0 space-y-6">
        <Card className={cn(panel, "border-primary/20 bg-[radial-gradient(ellipse_at_top_right,#32273b,transparent_65%),linear-gradient(#181d28,#141821)]")}>
          <CardContent className="p-5 sm:p-6">
            <fieldset className="min-w-0" disabled={selectionLocked}>
              <legend className="mb-5 flex w-full flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-3 text-base font-semibold sm:text-lg">
                  <CalendarDays aria-hidden="true" className="size-5 shrink-0 text-primary" />
                  {t(locale, "Рӯз ва соати намоиш", "Дата и время сеанса", "Date and showtime")}
                </span>
                <span className="text-sm text-muted-foreground first-letter:uppercase">
                  {formatShowDay(show.startsAt, locale)}
                </span>
              </legend>

              <div className="flex flex-wrap gap-2" role="group" aria-label={t(locale, "Интихоби рӯз", "Выбор даты", "Choose a date")}>
                {[...days].map(([day, dayShows]) => {
                  const isActiveDay = day === activeDayKey;
                  const startsAt = dayShows[0].startsAt;
                  const hasTickets = dayShows.some((item) => item.offers.some((offer) => offer.remaining > 0));

                  return (
                    <Button
                      key={day}
                      type="button"
                      variant="outline"
                      aria-pressed={isActiveDay}
                      onClick={() => {
                        if (isActiveDay) return;
                        const preferred = dayShows.find((item) => item.offers.some((offer) => offer.remaining > 0)) ?? dayShows[0];
                        selectShow(preferred);
                      }}
                      className={cn(
                        choice,
                        "min-w-[112px] flex-col items-start gap-1 px-3.5 py-2.5 text-left aria-pressed:text-primary",
                        !hasTickets && !isActiveDay && "opacity-65",
                      )}
                    >
                      <span className="text-xs font-medium opacity-85">
                        {formatWeekday(startsAt, locale)}
                      </span>
                      <span className="text-sm font-semibold">
                        {formatDate(startsAt, locale)}
                      </span>
                    </Button>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-dashed border-primary/22 pt-4">
                <p className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Clock3 aria-hidden="true" className="size-4 text-primary" />
                  {t(locale, "Соатҳои намоиш", "Время сеансов", "Showtimes")}
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                  {activeDayShows.map((item) => {
                    const isSelectedShow = item.id === show.id;
                    const available = item.offers.filter((offer) => offer.remaining > 0);
                    const minShowPrice = available.length > 0 ? Math.min(...available.map((offer) => offer.price)) : undefined;

                    return (
                      <Button
                        key={item.id}
                        type="button"
                        variant="outline"
                        aria-label={`${formatShowDay(item.startsAt, locale)}, ${formatTime(item.startsAt, locale)}`}
                        aria-pressed={isSelectedShow}
                        onClick={() => selectShow(item)}
                        className={cn(choice, "flex-col items-start gap-1 px-3.5 py-3 text-left aria-pressed:text-primary")}
                      >
                        <span className="font-serif text-2xl leading-none tabular-nums">
                          {formatTime(item.startsAt, locale)}
                        </span>
                        <span className={cn("text-xs font-normal", isSelectedShow ? "text-primary/85" : "text-muted-foreground")}>
                          {minShowPrice !== undefined ? `${t(locale, "аз", "от", "from")} ${formatPrice(minShowPrice, locale)}` : t(locale, "Ҷой нест", "Нет мест", "Sold out")}
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </div>
            </fieldset>
          </CardContent>
        </Card>

        <Card className={panel}>
          <CardContent className="p-5 sm:p-6">
            <fieldset className="min-w-0" disabled={selectionLocked}>
              <legend className="mb-5 flex items-center gap-3 text-base font-semibold sm:text-lg">
                <Armchair aria-hidden="true" className="size-5 shrink-0 text-primary" />
                {t(locale, "Навъи зал ва билет", "Тип зала и билета", "Hall and ticket type")}
              </legend>

              <div className="grid gap-3 sm:grid-cols-3">
                {tiers.map((tier) => {
                  const offer = show.offers.find((item) => item.hall.tier === tier);
                  const TierIcon = tierIcons[tier];

                  const isSelected = tier === selectedOffer?.hall.tier;
                  if (!offer) {
                    return (
                      <div key={tier} className="flex flex-col justify-between gap-3 rounded-xl border border-dashed border-border bg-background/40 p-4 text-muted-foreground">
                        <p className="flex items-center gap-2 text-sm font-medium">
                          <TierIcon aria-hidden="true" className="size-4" /> {tierLabel(tier, locale)}
                        </p>
                        <p className="text-sm">{t(locale, "0 билет мондааст", "Билетов осталось: 0", "0 tickets left")}</p>
                        <p className="border-t border-border pt-2.5 text-sm">{t(locale, "Дастрас нест", "Недоступно", "Unavailable")}</p>
                      </div>
                    );
                  }

                  return (
                    <Button
                      key={tier}
                      type="button"
                      variant="outline"
                      aria-pressed={isSelected}
                      onClick={() => {
                        if (isSelected) return;
                        setSelectedTier(tier);
                        updateQuantity(1);
                      }}
                      className={cn(choice, "flex-col items-stretch justify-between gap-3 p-4 text-left whitespace-normal")}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          className={cn(
                            "h-6 gap-1 rounded-full px-2.5 text-xs",
                            isSelected ? "border-primary/40 bg-primary/15 text-primary" : "border-border text-muted-foreground",
                          )}
                        >
                          <TierIcon aria-hidden="true" className="size-3" />
                          {tierLabel(tier, locale)}
                        </Badge>
                        {isSelected && <CircleCheck aria-hidden="true" className="size-4 text-primary" />}
                      </div>

                      <div>
                        <p className="text-base font-semibold leading-snug">{hallLabel(offer.hall, locale)}</p>
                        <p className="mt-1 text-sm font-normal text-muted-foreground">
                          {t(locale, `${offer.remaining} билет мондааст`, `Билетов осталось: ${offer.remaining}`, `${offer.remaining} ${offer.remaining === 1 ? "ticket" : "tickets"} left`)}
                        </p>
                      </div>

                      <div className="border-t border-dashed border-border pt-2.5">
                        <span className={cn("text-base font-semibold tabular-nums", isSelected ? "text-primary" : "text-foreground")}>
                          {formatPrice(offer.price, locale)}
                        </span>
                      </div>
                    </Button>
                  );
                })}
              </div>
            </fieldset>
          </CardContent>
        </Card>

        {selectedOffer && <HallPreview hall={selectedOffer.hall} category={category} />}
      </div>

      <div className="min-w-0 lg:sticky lg:top-6">
        {selectedOffer && (
          <Card className={cn(panel, "overflow-hidden border-primary/30 shadow-[0_26px_65px_-30px_#000c]")}>
            <div className="bg-linear-to-br from-[#d7fff4] via-primary to-[#9acbf7] px-5 pt-5 pb-4 text-primary-foreground sm:px-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="inline-flex items-center gap-2.5 font-serif text-[1.85rem] leading-none font-semibold tracking-tight">
                  <Ticket aria-hidden="true" className="size-5 shrink-0 -rotate-12" />
                  {t(locale, "Билети шумо", "Ваш билет", "Your ticket")}
                </h3>
                <Badge variant="outline" className="h-7 border-primary-foreground/30 bg-primary-foreground/8 px-2.5 text-sm text-primary-foreground">
                  {tierLabel(selectedOffer.hall.tier, locale)}
                </Badge>
              </div>
              <dl className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 border-t border-primary-foreground/20 pt-3 text-sm">
                <div>
                  <dt className="text-primary-foreground/80">{t(locale, "Рӯз ва соат", "Дата и время", "Date and time")}</dt>
                  <dd className="mt-1 font-semibold tabular-nums first-letter:uppercase">
                    {formatShowDay(show.startsAt, locale)} · {formatTime(show.startsAt, locale)}
                  </dd>
                </div>
                <div>
                  <dt className="text-primary-foreground/80">{t(locale, "Зал", "Зал", "Hall")}</dt>
                  <dd className="mt-1 font-semibold">
                    {hallLabel(selectedOffer.hall, locale)}
                  </dd>
                </div>
              </dl>
            </div>

            <div aria-hidden="true" className="relative z-1 -my-2.5 flex h-5 items-center">
              <span className="-ml-2.5 size-5 shrink-0 rounded-full bg-background" />
              <span className="w-full border-t border-dashed border-primary-foreground/45" />
              <span className="-mr-2.5 size-5 shrink-0 rounded-full bg-background" />
            </div>

            <CardContent className="space-y-5 p-5 pt-7 sm:p-6 sm:pt-8">
              {receipt ? (
                <BookingReceipt
                  booking={receipt}
                  demoMode={demoMode}
                  onDismiss={() => {
                    setDismissedBookingId(receipt.id);
                    setBuyerName("");
                    setBuyerPhone("");
                    updateQuantity(1);
                  }}
                />
              ) : (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span id="ticket-quantity-label" className="block text-sm font-semibold sm:text-base">
                        {t(locale, "Шумораи билетҳо", "Количество билетов", "Number of tickets")}
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {formatPrice(selectedOffer.price, locale)} × {orderQuantity}
                      </span>
                    </div>
                    <div aria-labelledby="ticket-quantity-label" role="group" className="flex items-center gap-2 rounded-xl border border-border bg-background/60 p-1">
                      <Button
                        aria-label={t(locale, "Кам кардани шумораи билетҳо", "Уменьшить количество билетов", "Remove a ticket")}
                        disabled={pending || orderQuantity <= 1}
                        size="icon"
                        type="button"
                        variant="ghost"
                        className="size-8 rounded-lg"
                        onClick={() => changeQuantity(-1)}
                      >
                        <Minus aria-hidden="true" />
                      </Button>
                      <output className="min-w-6 text-center text-base font-semibold tabular-nums">
                        {orderQuantity}
                      </output>
                      <Button
                        aria-label={t(locale, "Зиёд кардани шумораи билетҳо", "Увеличить количество билетов", "Add a ticket")}
                        disabled={pending || orderQuantity >= maxQuantity}
                        size="icon"
                        type="button"
                        variant="ghost"
                        className="size-8 rounded-lg"
                        onClick={() => changeQuantity(1)}
                      >
                        <Plus aria-hidden="true" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl border border-primary/20 bg-primary/7 px-4 py-3.5">
                    <span className="text-sm text-muted-foreground">{t(locale, "Маблағи умумӣ", "Итого", "Total")}</span>
                    <output className="font-serif text-[1.8rem] leading-none font-semibold text-primary tabular-nums">
                      {formatPrice(selectedOffer.price * orderQuantity, locale)}
                    </output>
                  </div>

                  {orderQuantity > 0 && (
                    <fieldset className="grid min-w-0 gap-4 border-t border-border/80 pt-4">
                      <legend className="float-left mb-3 text-base font-semibold">
                        {t(locale, "Маълумоти харидор", "Данные покупателя", "Buyer details")}
                      </legend>
                      <div className="clear-both grid gap-2">
                        <Label htmlFor="booking-name">{t(locale, "Номи харидор", "Имя покупателя", "Buyer name")}</Label>
                        <Input
                          id="booking-name"
                          name="name"
                          autoComplete="name"
                          maxLength={200}
                          aria-invalid={Boolean(error?.contactErrors?.name)}
                          aria-describedby={error?.contactErrors?.name ? "booking-name-error" : undefined}
                          className="h-11 rounded-xl bg-background/60"
                          placeholder={t(locale, "Ному насаби худро нависед", "Укажите имя и фамилию", "Enter your full name")}
                          required
                          readOnly={pending}
                          value={buyerName}
                          onChange={(event) => {
                            setBuyerName(event.currentTarget.value);
                            startNewAttempt();
                          }}
                        />
                        {error?.contactErrors?.name && (
                          <p id="booking-name-error" className="text-sm text-destructive">
                            {error.contactErrors.name}
                          </p>
                        )}
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="booking-phone">{t(locale, "Рақами телефон", "Номер телефона", "Phone number")}</Label>
                        <Input
                          id="booking-phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          maxLength={50}
                          aria-invalid={Boolean(error?.contactErrors?.phone)}
                          aria-describedby={error?.contactErrors?.phone ? "booking-phone-error" : "booking-phone-hint"}
                          className="h-11 rounded-xl bg-background/60"
                          placeholder="+992 90 000 00 00"
                          required
                          readOnly={pending}
                          value={buyerPhone}
                          onChange={(event) => {
                            setBuyerPhone(event.currentTarget.value);
                            startNewAttempt();
                          }}
                        />
                        {error?.contactErrors?.phone ? (
                          <p id="booking-phone-error" className="text-sm text-destructive">
                            {error.contactErrors.phone}
                          </p>
                        ) : (
                          <p id="booking-phone-hint" className="text-xs text-muted-foreground">
                            {t(locale, "Аз 7 то 15 рақам. Метавонед рамзи кишварро бо + нависед.", "От 7 до 15 цифр. Код страны можно указать со знаком +.", "Enter 7 to 15 digits. You can add a country code with +.")}
                          </p>
                        )}
                      </div>
                    </fieldset>
                  )}

                  {error && <BookingError message={error.message} />}

                  <div className="space-y-2.5 pt-1">
                    <Button disabled={pending || orderQuantity === 0} size="lg" type="submit" className="h-12 w-full gap-2 rounded-full text-base font-semibold">
                      <Ticket aria-hidden="true" />
                      {pending ? t(locale, "Брон сабт мешавад…", "Бронирование…", "Booking…") : orderQuantity ? t(locale, "Билетро брон кунед", "Забронировать", "Book tickets") : t(locale, "Билет дастрас нест", "Билетов нет", "Tickets unavailable")}
                    </Button>
                    <p className="text-center text-xs text-muted-foreground">
                      {demoMode ? t(locale, "Пардохт гирифта намешавад.", "Оплата не взимается.", "No payment will be taken.") : t(locale, "Пардохт дар касса пас аз брон.", "Оплата в кассе после бронирования.", "Pay at the box office after booking.")}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </form>
  );
}

function groupShowsByDay(shows: Showing[]) {
  const days = new Map<string, Showing[]>();
  for (const show of shows) {
    const day = dateKey(show.startsAt);
    const group = days.get(day);
    if (group) group.push(show);
    else days.set(day, [show]);
  }
  return days;
}

function BookingError({ message }: { message: string }) {
  const locale = useLocale();
  return (
    <Alert variant="destructive" className="rounded-xl p-3.5">
      <CircleAlert aria-hidden="true" />
      <AlertTitle>{t(locale, "Брон иҷро нашуд", "Не удалось забронировать", "Booking failed")}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}

function HallPreview({ hall, category }: { hall: Hall; category: Category }) {
  const locale = useLocale();
  return (
    <Card className={panel}>
      <CardContent className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-2xl tracking-tight">{t(locale, `Нақшаи ${hall.name}`, `План зала · ${tierLabel(hall.tier, locale)}`, `${hallLabel(hall, locale)} layout`)}</h3>
          <Badge variant="outline" className="h-7 border-primary/25 bg-primary/10 px-3 text-sm text-primary">
            {tierLabel(hall.tier, locale)}
          </Badge>
        </div>

        <div className="rounded-xl border border-border bg-[radial-gradient(ellipse_at_50%_0%,#403045,transparent_65%),linear-gradient(#10121c,#0b0d13)] px-4 pt-6 pb-5 text-center sm:px-6">
          <div className="mx-auto mb-5 max-w-72">
            <span aria-hidden="true" className="block h-4 rounded-[50%] border-t-2 border-primary/80 drop-shadow-[0_2px_9px_var(--primary)]" />
            <span className="text-sm font-medium tracking-widest text-primary">
              {category === "concert" ? t(locale, "Саҳна", "Сцена", "Stage") : t(locale, "Экран", "Экран", "Screen")}
            </span>
          </div>

          <div aria-hidden="true" className="mx-auto grid max-w-md gap-y-2">
            {Array.from({ length: hall.rows }, (_, row) => (
              <div key={row} className="flex items-center gap-3">
                <span className="w-4 text-right text-[10px] font-medium text-muted-foreground/70 tabular-nums">
                  {row + 1}
                </span>
                <div className="grid flex-1 gap-x-1.5" style={{ gridTemplateColumns: `repeat(${hall.seatsPerRow}, minmax(0, 1fr))` }}>
                  {Array.from({ length: hall.seatsPerRow }, (_, seat) => (
                    <span key={seat} className="aspect-[5/4] max-h-4 rounded-t-[4px] rounded-b-[2px] border border-primary/35 bg-primary/12" />
                  ))}
                </div>
                <span className="hidden w-4 text-left text-[10px] font-medium text-muted-foreground/70 tabular-nums sm:inline">
                  {row + 1}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-5 text-sm text-muted-foreground">
            {t(locale, `${hall.rows} қатор · ${hall.seatsPerRow} ҷой дар як қатор · ${hall.rows * hall.seatsPerRow} ҷойи умумӣ`, `Рядов: ${hall.rows} · Мест в ряду: ${hall.seatsPerRow} · Всего: ${hall.rows * hall.seatsPerRow}`, `${hall.rows} rows · ${hall.seatsPerRow} seats per row · ${hall.rows * hall.seatsPerRow} seats total`)}
          </p>
        </div>

        <p className="mt-3.5 text-sm leading-relaxed text-muted-foreground">{hallDescription(hall, locale)}</p>
        <Link href={`/halls/${encodeURIComponent(hall.id)}`} className={cn(buttonVariants({ variant: "outline" }), "mt-4 h-10 rounded-full px-4")}>
          {t(locale, "Намоиши зал дар 3D", "Открыть зал в 3D", "View hall in 3D")}
        </Link>
      </CardContent>
    </Card>
  );
}

function BookingReceipt({ booking, demoMode, onDismiss }: { booking: Booking; demoMode: boolean; onDismiss?: () => void }) {
  const locale = useLocale();
  return (
    <Alert className="gap-x-3 rounded-xl border-primary/35 bg-primary/10 p-4" ref={focusReceipt} role="status" tabIndex={-1}>
      <CircleCheck aria-hidden="true" className="text-primary" />
      <AlertTitle className="text-base text-primary">{t(locale, "Брон тасдиқ шуд", "Бронирование подтверждено", "Booking confirmed")}</AlertTitle>
      <AlertDescription className="grid gap-2 text-foreground">
        <p className="font-medium">
          {t(locale, `${booking.quantity} билет`, `Билетов: ${booking.quantity}`, `${booking.quantity} ${booking.quantity === 1 ? "ticket" : "tickets"}`)} · {tierLabel(booking.tier, locale)} · {formatPrice(booking.total, locale)}
        </p>
        <p className="break-all text-sm">
          {t(locale, "Рақами брон", "Номер брони", "Booking reference")} <span className="font-mono font-semibold text-primary">{booking.id}</span>
        </p>
        <p className="text-xs text-muted-foreground">
          {demoMode ? t(locale, "Ин рақами фармоиши санҷишӣ аст.", "Это номер тестового заказа.", "This is a demo booking reference.") : t(locale, "Ин рақамро ҳангоми пардохт ба касса нишон диҳед.", "Покажите этот номер в кассе при оплате.", "Show this reference at the box office when paying.")}
        </p>
        {onDismiss && (
          <Button className="mt-1 w-fit rounded-lg" type="button" variant="outline" onClick={onDismiss}>
            {t(locale, "Брони дигар", "Новая бронь", "Book again")}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}

function focusReceipt(element: HTMLDivElement | null) {
  element?.focus();
}
