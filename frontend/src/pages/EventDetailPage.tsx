import { Link, useParams } from "react-router";
import { getEventById } from "../api/event-service";
import { useAuth } from "../context/auth-context";
import { useRequest } from "../hooks/use-request";
import PageLayout from "../components/layout/PageLayout";
import EventDetail from "../components/events/EventDetail";
import { ErrorMessage, Loading } from "../components/common/Status";

// Detay listeden bulunmaz: adres doğrudan açılabilir ya da paylaşılabilir, o anda liste
// henüz yüklenmemiş olabilir. Sayfa kendi verisini GET /events/:id ile kendisi ister.
function EventDetailPage() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const { data: event, loading, error, status } = useRequest(`event:${id}`, () => getEventById(id));

  if (loading) {
    return (
      <PageLayout title="Etkinlik Detayı">
        <Loading />
      </PageLayout>
    );
  }

  if (!event) {
    // 404 (olmayan ya da silinmiş id) → "bulunamadı"; diğer hatalar (sunucu kapalı vb.) → mesaj.
    const notFound = status === 404;
    return (
      <PageLayout title={notFound ? "Etkinlik Bulunamadı" : "Etkinlik Detayı"}>
        <div className="hata-kutusu">
          <h2>{notFound ? "Etkinlik Bulunamadı" : "Etkinlik yüklenemedi"}</h2>
          {notFound ? (
            <p>Aradığınız etkinlik bulunamadı veya silinmiş olabilir.</p>
          ) : (
            <ErrorMessage message={error} />
          )}
          <Link className="btn-geri" to="/events">← Listeye dön</Link>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title={event.title}>
      <EventDetail event={event} canEdit={user !== null && event.owner === user._id} />
    </PageLayout>
  );
}

export default EventDetailPage;
