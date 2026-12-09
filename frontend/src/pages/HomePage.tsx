import { Link } from "react-router";
import { getUpcomingEvents } from "../api/event-service";
import { useRequest } from "../hooks/use-request";
import PageLayout, { SITE_NAME } from "../components/layout/PageLayout";
import EventList from "../components/events/EventList";
import { ErrorMessage, Loading } from "../components/common/Status";

// Yaklaşanları sıralamak backend'in işi: GET /events/upcoming bugün ve sonrasını,
// en yakın önce verir. Ana sayfada ilk 2'si gösterilir.
function HomePage() {
  const { data, loading, error } = useRequest("upcoming", getUpcomingEvents);

  return (
    <PageLayout title={SITE_NAME} text="Kampüsteki etkinlikleri keşfet, takip et ve katıl.">
      <section className="yaklasan-etkinlikler">
        <h2>Yaklaşan Etkinlikler</h2>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : (
          <EventList events={(data ?? []).slice(0, 2)} emptyText="Henüz yaklaşan etkinlik yok." />
        )}
        <Link className="btn-geri" to="/events">
          Tüm etkinlikleri gör
        </Link>
      </section>
    </PageLayout>
  );
}

export default HomePage;
