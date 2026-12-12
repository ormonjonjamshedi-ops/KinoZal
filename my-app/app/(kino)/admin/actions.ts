"use server";

import { revalidatePath } from "next/cache";

import { deleteAdminEvent, KinoApiError, saveAdminEvent } from "@/lib/kino/api";
import { readAdminToken } from "@/lib/kino/auth";
import { getLocale } from "@/lib/kino/get-locale";
import { t, type Locale } from "@/lib/kino/i18n";
import type { EventInput } from "@/lib/kino/types";

type MutationResult = { ok: true } | { ok: false; message: string };

function errorMessage(error: unknown, fallback: string, locale: Locale) {
  if (locale === "tg" && error instanceof KinoApiError) return error.message;
  return fallback;
}

function refreshProgram(id: string) {
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath(`/events/${encodeURIComponent(id)}`);
}

export async function saveEvent(id: string | null, input: EventInput): Promise<MutationResult> {
  const [token, locale] = await Promise.all([readAdminToken(), getLocale()]);

  if (!token) return { ok: false, message: t(locale, "Барои идома ба панели админ ворид шавед.", "Войдите в панель администратора, чтобы продолжить.", "Sign in to continue.") };
  if (id !== null && (typeof id !== "string" || !id || id.length > 128)) {
    return { ok: false, message: t(locale, "Намоиш ёфт нашуд.", "Событие не найдено.", "Event not found.") };
  }

  try {
    const saved = await saveAdminEvent(token, id, input);
    refreshProgram(saved.id);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: errorMessage(error, t(locale, "Сабти намоиш муяссар нашуд.", "Не удалось сохранить событие. Проверьте данные.", "Couldn’t save the event. Check the details."), locale) };
  }
}

export async function deleteEvent(id: string): Promise<MutationResult> {
  const [token, locale] = await Promise.all([readAdminToken(), getLocale()]);

  if (!token) return { ok: false, message: t(locale, "Барои идома ба панели админ ворид шавед.", "Войдите в панель администратора, чтобы продолжить.", "Sign in to continue.") };
  if (typeof id !== "string" || !id || id.length > 128) {
    return { ok: false, message: t(locale, "Намоиш ёфт нашуд.", "Событие не найдено.", "Event not found.") };
  }

  try {
    await deleteAdminEvent(token, id);
    refreshProgram(id);
    return { ok: true };
  } catch (error) {
    if (error instanceof KinoApiError && error.status === 409) {
      return { ok: false, message: errorMessage(error, t(locale, "Нест кардани намоиш муяссар нашуд.", "Нельзя удалить активное событие с проданными билетами.", "An active event with sold tickets can’t be deleted."), locale) };
    }

    return { ok: false, message: errorMessage(error, t(locale, "Нест кардани намоиш муяссар нашуд.", "Не удалось удалить событие.", "Couldn’t delete the event."), locale) };
  }
}
