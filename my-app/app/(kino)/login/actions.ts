"use server";

import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { createSession, endSession, KinoApiError } from "@/lib/kino/api";
import { legacyAdminCookie, sessionCookie, sessionCookieOptions } from "@/lib/kino/auth";
import { getLocale } from "@/lib/kino/get-locale";
import { t } from "@/lib/kino/i18n";

export async function signIn(_: string | null, data: FormData): Promise<string> {
  const locale = await getLocale();
  const credentialsRequired = t(locale, "Логин ва паролро ворид кунед.", "Введите логин и пароль.", "Enter your login and password.");
  const loginField = data.get("login");
  const key = data.get("key");
  const login = typeof loginField === "string" ? loginField.trim() : "";

  if (!login || login.length > 100 || typeof key !== "string" || !key || key.length > 1024) {
    return credentialsRequired;
  }

  let result;
  try {
    result = await createSession(login, key);
  } catch (error) {
    if (error instanceof KinoApiError && error.status === 400) {
      return credentialsRequired;
    }
    return t(locale, "Ворид шудан муяссар нашуд. Боз кӯшиш кунед.", "Не удалось войти. Попробуйте ещё раз.", "Could not sign in. Try again.");
  }

  const cookieStore = await cookies();
  cookieStore.set(sessionCookie, result.token, { ...sessionCookieOptions, maxAge: result.expiresIn });
  cookieStore.set(legacyAdminCookie, "", { ...sessionCookieOptions, path: "/admin", maxAge: 0 });
  redirect(result.role === "admin" ? "/admin" : "/user");
}

export async function signOut() {
  const cookieStore = await cookies();
  const tokens = new Set([cookieStore.get(sessionCookie)?.value, cookieStore.get(legacyAdminCookie)?.value]);
  await Promise.allSettled([...tokens].filter((token) => token !== undefined).map(endSession));
  cookieStore.set(sessionCookie, "", { ...sessionCookieOptions, maxAge: 0 });
  cookieStore.set(legacyAdminCookie, "", { ...sessionCookieOptions, path: "/admin", maxAge: 0 });
  redirect("/login", RedirectType.replace);
}
