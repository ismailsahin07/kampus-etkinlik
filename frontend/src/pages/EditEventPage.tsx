import { Link, useNavigate, useParams } from "react-router";
import { getEventById } from "../api/event-service";
import { useAuth } from "../context/auth-context";
import { useEvents } from "../context/events-context";
import { useRequest } from "../hooks/use-request";
import PageLayout from "../components/layout/PageLayout";
import EventForm from "../components/forms/EventForm";
import { ErrorMessage, Loading } from "../components/common/Status";

// Adres elle de yazılabilir: etkinlik id ile API'den istenir ve sahibi burada da kontrol edilir.
function EditEventPage() {
  const { id = "" } = useParams();
  const { user } = useAuth(); // ProtectedRoute sayesinde dolu
  const { updateEvent } = useEvents();
  const navigate = useNavigate();
  const { data: event, loading, error, status } = useRequest(`edit:${id}`, () => getEventById(id));

  if (loading) {
    return (
      <PageLayout title="Etkinlik Güncelle">
        <Loading />
      </PageLayout>
    );
  }

  if (!event) {
    const notFound = status === 404;
    return (
      <PageLayout title={notFound ? "Etkinlik Bulunamadı" : "Etkinlik Güncelle"}>
        <div className="hata-kutusu">
          <h2>{notFound ? "Etkinlik Bulunamadı" : "Etkinlik yüklenemedi"}</h2>
          {notFound ? (
            <p>Güncellemek istediğiniz etkinlik bulunamadı veya silinmiş olabilir.</p>
          ) : (
            <ErrorMessage message={error} />
          )}
          <Link className="btn-geri" to="/admin">← Yönetime dön</Link>
        </div>
      </PageLayout>
    );
  }

  // Sahibi değilse form yerine mesaj. (Form gönderilse bile backend 403 döner.)
  if (event.owner !== user?._id) {
    return (
      <PageLayout title="Etkinlik Güncelle">
        <div className="hata-kutusu">
          <h2>Bu etkinlik size ait değil</h2>
          <p>"{event.title}" etkinliğini sadece onu oluşturan kullanıcı güncelleyebilir.</p>
          <Link className="btn-geri" to="/admin">← Yönetime dön</Link>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Etkinlik Güncelle">
      {/* key: başka etkinliğe geçilirse form yeni değerlerle sıfırdan kurulur. */}
      <EventForm
        key={event._id}
        initial={event}
        submitLabel="Güncelle"
        onSubmit={async (input) => {
          const updated = await updateEvent(event._id, input);
          navigate("/admin", { state: { message: `"${updated.title}" güncellendi.` } });
        }}
      />
    </PageLayout>
  );
}

export default EditEventPage;
