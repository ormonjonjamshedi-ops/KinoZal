import "server-only";

import { cookies } from "next/headers";
import { getSession } from "./api";
import type { Session } from "./types";

export const sessionCookie = "kino_session";
export const legacyAdminCookie = "kino_admin";

export const sessionCookieOptions = {
  path: "/",
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
} as const;

export async function readSessionToken() {
  return (await cookies()).get(sessionCookie)?.value;
}

export async function readAdminToken() {
  const store = await cookies();
  return store.get(sessionCookie)?.value ?? store.get(legacyAdminCookie)?.value;
}

export async function readSession(): Promise<Session | null> {
  const token = await readSessionToken();
  if (!token) return null;

  try {
    return await getSession(token);
  } catch {
    return null;
  }
}
