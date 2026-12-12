"use server";

import { refresh } from "next/cache";
import { createBooking, KinoApiError } from "@/lib/kino/api";
import { getLocale } from "@/lib/kino/get-locale";
import { t, type Locale } from "@/lib/kino/i18n";
import { tiers, type Booking } from "@/lib/kino/types";

type ContactErrors = { name?: string; phone?: string };

export type BookingState =
  | { status: "idle" }
  | { status: "error"; message: string; attemptId: string; contactErrors?: ContactErrors }
  | { status: "confirmed"; booking: Booking };

export async function bookTickets(
  eventId: string,
  _state: BookingState,
  data: FormData,
): Promise<BookingState> {
  const locale = await getLocale();
  const showId = String(data.get("showId") ?? "");
  const selectedTier = data.get("tier");
  const tier = tiers.find((value) => value === selectedTier);
  const quantity = Number(data.get("quantity"));
  const attemptId = String(data.get("attemptId") ?? "");
  const nameField = data.get("name");
  const phoneField = data.get("phone");
  const name = typeof nameField === "string" ? nameField.trim().normalize("NFC") : "";
  const phone = typeof phoneField === "string" ? phoneField.trim() : "";

  if (!showId || !tier || !Number.isInteger(quantity) || quantity < 1 || quantity > 10 || !/^[a-z0-9-]{1,64}$/.test(attemptId)) {
    return { status: "error", message: t(locale, "Намоиш, навъи зал ва шумораи билетҳоро интихоб кунед.", "Выберите сеанс, тип зала и количество билетов.", "Choose a showtime, hall type, and ticket quantity."), attemptId };
  }

  const contactErrors: ContactErrors = {};
  const nameLength = [...name].length;
  if (nameLength < 2 || nameLength > 100 || /\p{Cc}/u.test(name)) {
    contactErrors.name = t(locale, "Ном бояд аз 2 то 100 аломат дошта бошад.", "Имя должно содержать от 2 до 100 символов.", "Enter a name between 2 and 100 characters.");
  }
  const digitCount = phone.replace(/\D/g, "").length;
  if (phone.length > 50 || !/^\+?[\d ().\u00a0\u202f-]+$/.test(phone) || digitCount < 7 || digitCount > 15) {
    contactErrors.phone = t(locale, "Рақами телефонро бо 7 то 15 рақам ворид кунед.", "Введите номер телефона из 7–15 цифр.", "Enter a phone number with 7 to 15 digits.");
  }
  if (contactErrors.name || contactErrors.phone) {
    return { status: "error", message: t(locale, "Маълумоти харидорро санҷед.", "Проверьте данные покупателя.", "Check the buyer details."), attemptId, contactErrors };
  }

  const input = { eventId, showId, tier, quantity, name, phone };
  try {
    const { id, eventId, showId, tier, quantity, total, createdAt } = await createBooking(input, attemptId);
    refresh();
    return { status: "confirmed", booking: { id, eventId, showId, tier, quantity, total, createdAt } };
  } catch (error) {
    if (error instanceof KinoApiError && [404, 409, 410].includes(error.status)) {
      refresh();
    }

    return {
      status: "error",
      message: bookingErrorMessage(error, locale),
      attemptId,
    };
  }
}

function bookingErrorMessage(error: unknown, locale: Locale) {
  if (error instanceof KinoApiError && error.status < 500) {
    if (locale === "tg") return error.message;

    const remaining = error.message.match(/^Барои ин намоиш (\d+) билет мондааст\.$/)?.[1];
    if (remaining) return locale === "ru" ? `На этот сеанс осталось билетов: ${remaining}.` : `Tickets left for this showtime: ${remaining}.`;
    if (error.status === 404 || error.status === 410 || error.message === "Ин намоиш аллакай оғоз шудааст.") {
      return locale === "ru" ? "Этот сеанс больше недоступен. Выберите другой." : "This showtime is no longer available. Choose another one.";
    }
  }

  return t(locale, "Бронро сабт карда натавонистем. Баъдтар боз кӯшиш кунед.", "Не удалось забронировать билеты. Попробуйте ещё раз.", "We couldn’t book your tickets. Please try again.");
}
