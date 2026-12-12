import "server-only";

import axios, { type AxiosRequestConfig } from "axios";
import type { Booking, BookingInput, Dashboard, Event, EventInput, Hall, Session } from "./types";

// All Next.js requests to the Node.js API use this client.
const api = axios.create({
  baseURL: process.env.KINO_API_URL || "http://127.0.0.1:4100",
  timeout: 5_000,
  headers: { Accept: "application/json" },
});

export function isDemoMode() {
  return process.env.KINO_DEMO_MODE !== "false";
}

export class KinoApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "KinoApiError";
  }
}

async function request<T>(url: string, options: AxiosRequestConfig = {}): Promise<T> {
  let response;
  try {
    response = await api.request<T>({ ...options, url });
  } catch (error) {
    if (axios.isAxiosError<{ message?: string }>(error) && error.response) {
      const { status, data } = error.response;
      const message = typeof data?.message === "string" ? data.message : "Дархост иҷро нашуд.";
      throw new KinoApiError(status, message);
    }
    throw new KinoApiError(503, "Пайваст шудан ба сервер муяссар нашуд. Каме дертар боз кӯшиш кунед.");
  }

  if (response.status === 204) return undefined as T;
  if (!response.data || typeof response.data !== "object") {
    throw new KinoApiError(502, "Ҷавоби сервер хонда нашуд.");
  }
  return response.data;
}

function authorization(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export function getEvents() {
  return request<Event[]>("/events");
}

export function getEvent(id: string) {
  return request<Event>(`/events/${encodeURIComponent(id)}`);
}

export function getHalls() {
  return request<Hall[]>("/halls");
}

export function getHall(id: string) {
  return request<Hall>(`/halls/${encodeURIComponent(id)}`);
}

export function createBooking(data: BookingInput, attemptId: string) {
  return request<Booking>("/bookings", { method: "POST", data, headers: { "Idempotency-Key": attemptId } });
}

export function createSession(login: string, key: string) {
  return request<{ token: string; role: Session["role"]; expiresIn: number }>("/session", { method: "POST", data: { login, key } });
}

export function getSession(token: string) {
  return request<Session>("/session", { headers: authorization(token) });
}

export function endSession(token: string) {
  return request<void>("/session", { method: "DELETE", headers: authorization(token) });
}

export function getDashboard(token: string) {
  return request<Dashboard>("/admin/dashboard", { headers: authorization(token) });
}

export function saveAdminEvent(token: string, id: string | null, data: EventInput) {
  const url = id ? `/admin/events/${encodeURIComponent(id)}` : "/admin/events";
  return request<Event>(url, { method: id ? "PUT" : "POST", data, headers: authorization(token) });
}

export function deleteAdminEvent(token: string, id: string) {
  return request<void>(`/admin/events/${encodeURIComponent(id)}`, { method: "DELETE", headers: authorization(token) });
}
