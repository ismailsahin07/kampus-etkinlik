import { useEffect, useState, type ReactNode } from "react";
import type { CampusEvent, CampusEventInput } from "../types/campus-event";
import * as eventService from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { apiDateToInput } from "../utils/format-date";
import { EventsContext } from "./events-context";

// API listeyi tarihe göre sıralı verir; eklenen/güncellenen kayıt da sırasına otursun.
const sortKey = (e: CampusEvent) => `${apiDateToInput(e.date)} ${e.time}`;
const sortByDate = (list: CampusEvent[]) => [...list].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

// Liste artık sahte veri değil: açılışta GET /events ile gelir.
function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Bağımlılık dizisi [] → sadece ilk açılışta bir kez istenir (yoksa sonsuz döngü).
  useEffect(() => {
    let active = true; // bileşen kapandıysa gelen yanıt state'e yazılmaz
    eventService
      .getEvents()
      .then((list) => {
        if (active) setEvents(list);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Sıra önemli: önce API, sonra state. İstek başarısız olursa hata fırlar, liste değişmez.
  // Listeye form verisi değil, backend'in yanıtı eklenir (_id ve owner sadece yanıtta var).
  async function addEvent(input: CampusEventInput) {
    const created = await eventService.createEvent(input);
    setEvents((prev) => sortByDate([...prev, created]));
    return created;
  }

  async function updateEvent(id: string, input: CampusEventInput) {
    const updated = await eventService.updateEvent(id, input);
    setEvents((prev) => sortByDate(prev.map((e) => (e._id === id ? updated : e))));
    return updated;
  }

  async function deleteEvent(id: string) {
    await eventService.deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e._id !== id));
  }

  return (
    <EventsContext.Provider value={{ events, loading, error, addEvent, updateEvent, deleteEvent }}>
      {children}
    </EventsContext.Provider>
  );
}

export default EventsProvider;
