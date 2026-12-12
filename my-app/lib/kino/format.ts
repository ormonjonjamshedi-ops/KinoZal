import { t, type Locale } from "./i18n";
import type { Category, Hall, Tier } from "./types";

const tierLabels = {
  vip: "VIP",
  pro: "Pro",
  standard: "Оддӣ",
} satisfies Record<Tier, string>;

export function categoryLabel(category: Category, locale: Locale = "tg") {
  if (category === "movie") return t(locale, "Кино", "Фильм", "Film");
  if (category === "concert") return t(locale, "Консерт", "Концерт", "Concert");
  return t(locale, "Мултфилм", "Мультфильм", "Animation");
}

export function tierLabel(tier: Tier, locale: Locale = "tg") {
  return tier === "standard" ? t(locale, "Оддӣ", "Стандарт", "Standard") : tierLabels[tier];
}

export function hallLabel(hall: Hall, locale: Locale = "tg") {
  if (locale === "tg") return hall.name;
  const tier = tierLabel(hall.tier, locale);
  return locale === "ru" ? `Зал ${tier}` : `${tier} hall`;
}

export function hallDescription(hall: Hall, locale: Locale = "tg") {
  if (hall.tier === "vip") return t(locale, hall.description, "Широкие кресла и больше пространства между рядами.", "Wide seats with extra legroom between rows.");
  if (hall.tier === "pro") return t(locale, hall.description, "Удобные кресла и объёмный звук.", "Comfortable seats with surround sound.");
  return t(locale, hall.description, "Классический зал с большим экраном.", "A classic auditorium with a large screen.");
}

export const cinemaTimeZone = "Asia/Dushanbe";

const weekdays = {
  Mon: "Душанбе",
  Tue: "Сешанбе",
  Wed: "Чоршанбе",
  Thu: "Панҷшанбе",
  Fri: "Ҷумъа",
  Sat: "Шанбе",
  Sun: "Якшанбе",
};
const months = ["январ", "феврал", "март", "апрел", "май", "июн", "июл", "август", "сентябр", "октябр", "ноябр", "декабр"];

const calendarDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: cinemaTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "short",
});
const timeOptions = {
  timeZone: cinemaTimeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
} satisfies Intl.DateTimeFormatOptions;
const localTime = new Intl.DateTimeFormat("en-GB", timeOptions);
const russianTime = new Intl.DateTimeFormat("ru-RU", timeOptions);
const localPrice = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
const englishPrice = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });
const regionalDates = {
  ru: new Intl.DateTimeFormat("ru-RU", { timeZone: cinemaTimeZone, day: "numeric", month: "long" }),
  en: new Intl.DateTimeFormat("en-GB", { timeZone: cinemaTimeZone, day: "numeric", month: "long" }),
};
const regionalWeekdays = {
  ru: new Intl.DateTimeFormat("ru-RU", { timeZone: cinemaTimeZone, weekday: "long" }),
  en: new Intl.DateTimeFormat("en-GB", { timeZone: cinemaTimeZone, weekday: "long" }),
};

function dateParts(startsAt: string) {
  const values = calendarDate.formatToParts(new Date(startsAt));
  const get = (type: string) => values.find((part) => part.type === type)?.value ?? "";
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    weekday: weekdays[get("weekday") as keyof typeof weekdays],
  };
}

export function dateKey(startsAt: string) {
  const { year, month, day } = dateParts(startsAt);
  return `${year}-${month}-${day}`;
}

export function formatDate(startsAt: string, locale: Locale = "tg") {
  if (locale !== "tg") return regionalDates[locale].format(new Date(startsAt));
  const { day, month } = dateParts(startsAt);
  return `${Number(day)} ${months[Number(month) - 1]}`;
}

export function formatWeekday(startsAt: string, locale: Locale = "tg") {
  return locale === "tg" ? dateParts(startsAt).weekday : regionalWeekdays[locale].format(new Date(startsAt));
}

export function formatShowDay(startsAt: string, locale: Locale = "tg") {
  return `${formatWeekday(startsAt, locale)}, ${formatDate(startsAt, locale)}`;
}

export function formatTime(startsAt: string, locale: Locale = "tg") {
  return (locale === "ru" ? russianTime : localTime).format(new Date(startsAt));
}

export function formatDateTime(startsAt: string, locale: Locale = "tg") {
  return `${formatDate(startsAt, locale)}, ${formatTime(startsAt)}`;
}

export function formatPrice(price: number, locale: Locale = "tg") {
  return locale === "en" ? `${englishPrice.format(price)} TJS` : `${localPrice.format(price)} ${locale === "ru" ? "сомони" : "сомонӣ"}`;
}
