// Etkinlik listesinin tek kaynağı: API'den bir kez yüklenir, ekle/güncelle/sil önce
// API'ye gider, sonra bu listeye yansır. Context'i kullanan bütün sayfalar aynı anda güncellenir.
import { createContext, useContext } from "react";
import type { CampusEvent, CampusEventInput } from "../types/campus-event";

export interface EventsContextValue {
  events: CampusEvent[];
  loading: boolean; // ilk liste henüz gelmedi
  error: string; // liste alınamadıysa kullanıcıya gösterilecek mesaj; yoksa ""
  addEvent: (input: CampusEventInput) => Promise<CampusEvent>;
  updateEvent: (id: string, input: CampusEventInput) => Promise<CampusEvent>;
  deleteEvent: (id: string) => Promise<void>;
}

export const EventsContext = createContext<EventsContextValue | null>(null);

export function useEvents() {
  const value = useContext(EventsContext);
  if (!value) throw new Error("useEvents, EventsProvider içinde kullanılmalı.");
  return value;
}
