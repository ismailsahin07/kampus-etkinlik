import { useNavigate } from "react-router";
import { useEvents } from "../context/events-context";
import PageLayout from "../components/layout/PageLayout";
import EventForm from "../components/forms/EventForm";

// Sadece giriş yapan kullanıcı açabilir (App.tsx'te ProtectedRoute). İstek token ile gider;
// sahibi backend token'dan belirler.
function AddEventPage() {
  const { addEvent } = useEvents();
  const navigate = useNavigate();

  return (
    <PageLayout title="Etkinlik Ekle">
      <EventForm
        submitLabel="Kaydet"
        onSubmit={async (input) => {
          const created = await addEvent(input); // hata fırlarsa form yakalar, sayfada kalınır
          navigate("/admin", { state: { message: `"${created.title}" eklendi.` } });
        }}
      />
    </PageLayout>
  );
}

export default AddEventPage;
