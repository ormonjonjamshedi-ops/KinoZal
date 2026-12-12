"use client";

import { useId, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { CircleAlert, Plus, Trash2 } from "lucide-react";

import { saveEvent } from "@/app/(kino)/admin/actions";
import { useLocale } from "@/components/kino/locale-provider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { categoryLabel, cinemaTimeZone, hallLabel } from "@/lib/kino/format";
import { t } from "@/lib/kino/i18n";
import { categories, type Category, type Event, type EventInput, type Hall } from "@/lib/kino/types";

type OfferDraft = { key: string; hallId: string; price: string; capacity: string };
type ShowDraft = { key: string; id?: string; time: string; originalTime?: string; offers: OfferDraft[] };

const localDateTime = new Intl.DateTimeFormat("en-CA", {
  timeZone: cinemaTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function toLocalInput(iso: string) {
  const parts = Object.fromEntries(localDateTime.formatToParts(new Date(iso)).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

function hallCapacity(hall: Hall) {
  return hall.rows * hall.seatsPerRow;
}

function draftOffer(hall: Hall): OfferDraft {
  return { key: hall.id, hallId: hall.id, price: "", capacity: String(hallCapacity(hall)) };
}

function draftShow(key: string, hall: Hall | undefined): ShowDraft {
  return { key, time: "", offers: hall ? [draftOffer(hall)] : [] };
}

function EditorField({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

export function EventEditor({ event, halls, onSaved }: { event?: Event; halls: Hall[]; onSaved: () => void }) {
  const locale = useLocale();
  const tx = (tg: string, ru: string, en: string) => t(locale, tg, ru, en);
  const prefix = useId();
  const draftSequence = useRef(0);
  const defaultHall = halls.find((hall) => hall.tier === "standard") ?? halls[0];
  const [title, setTitle] = useState(event?.title ?? "");
  const [category, setCategory] = useState<Category>(event?.category ?? "movie");
  const [description, setDescription] = useState(event?.description ?? "");
  const [duration, setDuration] = useState(event ? String(event.duration) : "");
  const [artwork, setArtwork] = useState(event?.artwork ?? "");
  const [trailerId, setTrailerId] = useState(event?.trailerId ?? "");
  const [shows, setShows] = useState<ShowDraft[]>(() => event?.shows.map((show) => ({
    key: show.id,
    id: show.id,
    time: toLocalInput(show.startsAt),
    originalTime: show.startsAt,
    offers: show.offers.map((offer) => ({
      key: offer.hall.id,
      hallId: offer.hall.id,
      price: String(offer.price),
      capacity: String(offer.capacity),
    })),
  })) ?? [draftShow("initial", defaultHall)]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function nextDraftKey() {
    draftSequence.current += 1;
    return `draft-${draftSequence.current}`;
  }

  function updateShow(key: string, update: (show: ShowDraft) => ShowDraft) {
    setShows((current) => current.map((show) => show.key === key ? update(show) : show));
  }

  function updateOffer(showKey: string, offerKey: string, changes: Partial<OfferDraft>) {
    updateShow(showKey, (show) => ({
      ...show,
      offers: show.offers.map((offer) => offer.key === offerKey ? { ...offer, ...changes } : offer),
    }));
  }

  function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    setError(null);

    if (shows.some((show) => !Number.isFinite(Date.parse(`${show.time}:00+05:00`)))) {
      setError(tx("Сана ва соати ҳар сеансро дуруст ворид кунед.", "Укажите дату и время каждого сеанса.", "Enter the date and time for each screening."));
      return;
    }

    const trailer = trailerId.trim();
    if (category !== "concert" && trailer && !/^[A-Za-z0-9_-]{11}$/.test(trailer)) {
      setError(tx("Рамзи трейлери YouTube бояд 11 аломат дошта бошад.", "Код трейлера YouTube должен содержать 11 символов.", "The YouTube trailer ID must be 11 characters."));
      return;
    }

    const input: EventInput = {
      title,
      category,
      description,
      duration: Number(duration),
      artwork,
      trailerId: category === "concert" ? undefined : trailer,
      shows: shows.map((show) => ({
        id: show.id,
        startsAt: show.originalTime && toLocalInput(show.originalTime) === show.time
          ? show.originalTime
          : new Date(`${show.time}:00+05:00`).toISOString(),
        offers: show.offers.map(({ hallId, price, capacity }) => ({ hallId, price: Number(price), capacity: Number(capacity) })),
      })),
    };

    startTransition(async () => {
      try {
        const result = await saveEvent(event?.id ?? null, input);
        if (result.ok) onSaved();
        else setError(result.message);
      } catch {
        setError(tx("Сабти намоиш муяссар нашуд. Боз кӯшиш кунед.", "Не удалось сохранить событие. Попробуйте ещё раз.", "Could not save the event. Please try again."));
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="min-w-0">
      <fieldset disabled={pending} className="grid min-w-0 gap-6 pb-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <EditorField id={`${prefix}-title`} label={tx("Номи намоиш", "Название события", "Event name")}>
            <Input id={`${prefix}-title`} value={title} onChange={(change) => setTitle(change.target.value)} required maxLength={100} className="h-10" />
          </EditorField>
          <EditorField id={`${prefix}-category`} label={tx("Навъи намоиш", "Тип события", "Event type")}>
            <NativeSelect id={`${prefix}-category`} value={category} onChange={(change) => setCategory(change.target.value as Category)} className="w-full [&>select]:h-10">
              {categories.map((value) => <NativeSelectOption key={value} value={value}>{categoryLabel(value, locale)}</NativeSelectOption>)}
            </NativeSelect>
          </EditorField>
          <EditorField id={`${prefix}-duration`} label={tx("Давомнокӣ (дақиқа)", "Длительность (минуты)", "Duration (minutes)")}>
            <Input id={`${prefix}-duration`} type="number" min={1} max={1000} value={duration} onChange={(change) => setDuration(change.target.value)} required className="h-10" />
          </EditorField>
          <EditorField
            id={`${prefix}-artwork`}
            label={category === "concert" ? tx("Тасвири консерт (ихтиёрӣ)", "Фото концерта (необязательно)", "Concert photo (optional)") : tx("Афиша", "Постер", "Poster")}
          >
            <Input id={`${prefix}-artwork`} value={artwork} onChange={(change) => setArtwork(change.target.value)} maxLength={2048} placeholder={tx("Пайванди HTTPS ё роҳи тасвири дохилӣ", "HTTPS-ссылка или внутренний путь", "HTTPS link or local image path")} required={category !== "concert"} className="h-10" />
          </EditorField>
          {category !== "concert" && (
            <EditorField id={`${prefix}-trailer`} label={tx("Рамзи трейлери YouTube (ихтиёрӣ)", "ID трейлера YouTube (необязательно)", "YouTube trailer ID (optional)")}>
              <Input id={`${prefix}-trailer`} value={trailerId} onChange={(change) => setTrailerId(change.target.value)} maxLength={11} placeholder={tx("11 аломат", "11 символов", "11 characters")} className="h-10" />
            </EditorField>
          )}
          <div className="sm:col-span-2">
            <EditorField id={`${prefix}-description`} label={tx("Шарҳи намоиш", "Описание события", "Event description")}>
              <Textarea id={`${prefix}-description`} value={description} onChange={(change) => setDescription(change.target.value)} required maxLength={2500} rows={3} />
            </EditorField>
          </div>
        </div>

        <section className="grid gap-3" aria-labelledby={`${prefix}-sessions`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid gap-1">
              <h3 id={`${prefix}-sessions`} className="font-serif text-2xl leading-none tracking-tight">{tx("Сеансҳо", "Сеансы", "Screenings")}</h3>
              <p className="text-sm text-muted-foreground">{tx("Сана ва соат бо вақти Душанбе", "Дата и время по Душанбе", "Date and time in Dushanbe")}</p>
            </div>
            <Button type="button" variant="outline" disabled={shows.length >= 50} onClick={() => {
              const show = draftShow(nextDraftKey(), defaultHall);
              setShows((current) => [...current, show]);
            }}>
              <Plus aria-hidden="true" />
              {tx("Иловаи сеанс", "Добавить сеанс", "Add screening")}
            </Button>
          </div>
          {shows.map((show, showIndex) => (
            <Card key={show.key} size="sm" className="rounded-xl border border-border bg-background/55 ring-0 [--card-spacing:--spacing(4)]">
              <CardContent className="grid gap-4">
                <div className="flex items-start justify-between gap-4">
                  <EditorField id={`${prefix}-${show.key}-time`} label={tx(`Сана ва соати сеанси ${showIndex + 1}`, `Дата и время сеанса ${showIndex + 1}`, `Screening ${showIndex + 1} date and time`)}>
                    <Input id={`${prefix}-${show.key}-time`} type="datetime-local" value={show.time} onChange={(change) => updateShow(show.key, (current) => ({ ...current, time: change.target.value }))} required className="h-10" />
                  </EditorField>
                  {shows.length > 1 && (
                    <Button type="button" variant="ghost" size="icon-lg" aria-label={tx(`Хориҷ кардани сеанси ${showIndex + 1}`, `Убрать сеанс ${showIndex + 1}`, `Remove screening ${showIndex + 1}`)} onClick={() => setShows((current) => current.filter(({ key }) => key !== show.key))}>
                      <Trash2 aria-hidden="true" />
                    </Button>
                  )}
                </div>
                {show.offers.map((offer, index) => {
                  const selectedHall = halls.find((hall) => hall.id === offer.hallId);
                  const usedTiers = new Set(show.offers.filter(({ key }) => key !== offer.key).map(({ hallId }) => halls.find((hall) => hall.id === hallId)?.tier));
                  const baseId = `${prefix}-${show.key}-${offer.key}`;

                  return (
                    <div key={offer.key} className="grid grid-cols-2 items-end gap-3 border-t pt-3 sm:grid-cols-[minmax(0,1.5fr)_1fr_1fr_auto]">
                      <div className="col-span-2 sm:col-span-1">
                        <EditorField id={`${baseId}-hall`} label={tx("Зал", "Зал", "Hall")}>
                          <NativeSelect id={`${baseId}-hall`} value={offer.hallId} onChange={(change) => {
                            const hall = halls.find(({ id }) => id === change.target.value);
                            if (hall) updateOffer(show.key, offer.key, { hallId: hall.id, capacity: String(hallCapacity(hall)) });
                          }} className="w-full [&>select]:h-10">
                            {halls.filter((hall) => hall.id === offer.hallId || !usedTiers.has(hall.tier)).map((hall) => (
                              <NativeSelectOption key={hall.id} value={hall.id}>{hallLabel(hall, locale)}</NativeSelectOption>
                            ))}
                          </NativeSelect>
                        </EditorField>
                      </div>
                      <EditorField id={`${baseId}-price`} label={tx("Нарх (сомонӣ)", "Цена (сомони)", "Price (TJS)")}>
                        <Input id={`${baseId}-price`} type="number" min={0} max={100000} step={0.01} value={offer.price} onChange={(change) => updateOffer(show.key, offer.key, { price: change.target.value })} required className="h-10" />
                      </EditorField>
                      <EditorField id={`${baseId}-capacity`} label={tx("Шумораи билет", "Количество билетов", "Ticket capacity")}>
                        <Input id={`${baseId}-capacity`} type="number" min={1} max={selectedHall ? hallCapacity(selectedHall) : undefined} value={offer.capacity} onChange={(change) => updateOffer(show.key, offer.key, { capacity: change.target.value })} required className="h-10" />
                      </EditorField>
                      {show.offers.length > 1 && (
                        <Button type="button" variant="ghost" size="icon-lg" className="col-span-2 justify-self-end sm:col-span-1" aria-label={tx(`Хориҷ кардани зали ${index + 1} аз сеанси ${showIndex + 1}`, `Убрать зал ${index + 1} из сеанса ${showIndex + 1}`, `Remove hall ${index + 1} from screening ${showIndex + 1}`)} onClick={() => updateShow(show.key, (current) => ({ ...current, offers: current.offers.filter(({ key }) => key !== offer.key) }))}>
                          <Trash2 aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  );
                })}
                {show.offers.length < 3 && halls.some((hall) => !show.offers.some((offer) => halls.find(({ id }) => id === offer.hallId)?.tier === hall.tier)) && (
                  <Button type="button" variant="outline" className="w-fit" onClick={() => {
                    const freeHall = halls.find((hall) => !show.offers.some((offer) => halls.find(({ id }) => id === offer.hallId)?.tier === hall.tier));
                    if (freeHall) {
                      const offer = { ...draftOffer(freeHall), key: nextDraftKey() };
                      updateShow(show.key, (current) => ({ ...current, offers: [...current.offers, offer] }));
                    }
                  }}>
                    <Plus aria-hidden="true" />
                    {tx("Иловаи зал", "Добавить зал", "Add hall")}
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </section>
        {error && (
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </fieldset>
      <DialogFooter className="sticky bottom-0 bg-popover">
        <DialogClose type="button" render={<Button variant="outline" disabled={pending} />}>
          {tx("Бекор кардан", "Отмена", "Cancel")}
        </DialogClose>
        <Button type="submit" disabled={pending}>
          {pending ? tx("Сабт шуда истодааст…", "Сохраняется…", "Saving…") : tx("Сабт кардан", "Сохранить", "Save")}
        </Button>
      </DialogFooter>
    </form>
  );
}
