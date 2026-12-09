import { useSearchParams } from "react-router";
import { categories, type Category } from "../types/campus-event";
import { getEvents } from "../api/event-service";
import { useEvents } from "../context/events-context";
import { useRequest } from "../hooks/use-request";
import PageLayout from "../components/layout/PageLayout";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import { ErrorMessage, Loading } from "../components/common/Status";

function EventsPage() {
  // Arama ve kategori adreste durur (?q=robot&kategori=Atölye):
  // detaydan geri gelince ya da sayfa yenilenince filtre kaybolmaz.
  const [params, setParams] = useSearchParams();
  const searchText = params.get("q") ?? "";
  const raw = params.get("kategori") ?? "";
  const category = (categories as string[]).includes(raw) ? (raw as Category) : "";

  function update(name: "q" | "kategori", value: string) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true },
    );
  }

  // Süzmeyi backend yapar: filtre varsa GET /events?search=…&category=… atılır
  // (aramada yazma bitince, 300 ms sonra). Filtre yoksa Context'teki tam liste kullanılır;
  // eklenen/silinen etkinlik orada zaten güncel.
  const all = useEvents();
  const filtering = searchText.trim() !== "" || category !== "";
  const filtered = useRequest(
    filtering ? `${searchText.trim()}|${category}` : null,
    () => getEvents({ search: searchText, category }),
    300,
  );
  const { loading, error } = filtering ? filtered : all;
  const list = (filtering ? filtered.data : all.events) ?? [];

  return (
    <PageLayout title="Tüm Etkinlikler" text="Kampüste düzenlenen bütün etkinlikler.">
      <EventFilter searchText={searchText} category={category} categories={categories}
        onSearchChange={(t) => update("q", t)} onCategoryChange={(c) => update("kategori", c)} />
      {/* Sıra: yükleniyor → hata → boş → kartlar */}
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <>
          {list.length > 0 && <p id="sonuc">{list.length} etkinlik listeleniyor.</p>}
          <EventList
            events={list}
            emptyText={filtering ? "Aramanıza uygun etkinlik bulunamadı." : "Henüz etkinlik yok."}
          />
        </>
      )}
    </PageLayout>
  );
}

export default EventsPage;
