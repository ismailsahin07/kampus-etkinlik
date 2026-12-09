// /events istekleri. Bileşenler Axios'u doğrudan çağırmaz, bu fonksiyonları çağırır.
// Her biri ortak istemciyi kullanır ve yanıtın data kısmını döndürür.
import client from "./client";
import type { CampusEvent, CampusEventInput } from "../types/campus-event";

export interface EventQuery {
  search?: string;
  category?: string;
}

/** GET /events?search=…&category=… — süzmeyi backend yapar. Boş değerler gönderilmez. */
export async function getEvents(query: EventQuery = {}): Promise<CampusEvent[]> {
  const params: EventQuery = {};
  if (query.search?.trim()) params.search = query.search.trim();
  if (query.category) params.category = query.category;
  const { data } = await client.get<CampusEvent[]>("/events", { params });
  return data;
}

/** GET /events/upcoming — bugün ve sonrası, en yakın önce. */
export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const { data } = await client.get<CampusEvent[]>("/events/upcoming");
  return data;
}

/** GET /events/:id — yoksa 404. */
export async function getEventById(id: string): Promise<CampusEvent> {
  const { data } = await client.get<CampusEvent>(`/events/${encodeURIComponent(id)}`);
  return data;
}

/** POST /events — token interceptor'dan gelir; yanıt _id ve owner içerir. */
export async function createEvent(input: CampusEventInput): Promise<CampusEvent> {
  const { data } = await client.post<CampusEvent>("/events", input);
  return data;
}

/** PATCH /events/:id — sadece sahibi (değilse 403); güncel kayıt döner. */
export async function updateEvent(id: string, input: Partial<CampusEventInput>): Promise<CampusEvent> {
  const { data } = await client.patch<CampusEvent>(`/events/${encodeURIComponent(id)}`, input);
  return data;
}

/** DELETE /events/:id — sadece sahibi; 204, gövde yok. */
export async function deleteEvent(id: string): Promise<void> {
  await client.delete(`/events/${encodeURIComponent(id)}`);
}
