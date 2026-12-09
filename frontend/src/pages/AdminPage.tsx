import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../context/auth-context";
import { useEvents } from "../context/events-context";
import { getErrorMessage } from "../api/client";
import { formatDate } from "../utils/format-date";
import PageLayout from "../components/layout/PageLayout";
import { ErrorMessage, Loading } from "../components/common/Status";

function AdminPage() {
  const { events, loading, error, deleteEvent } = useEvents();
  const { user } = useAuth(); // ProtectedRoute sayesinde dolu
  // Ekle/Güncelle sayfası buraya dönerken mesajı router state'iyle gönderir.
  const location = useLocation();
  const [message, setMessage] = useState<{ text: string; ok: boolean } | undefined>(
    location.state?.message ? { text: location.state.message, ok: true } : undefined,
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function remove(id: string, title: string) {
    // Silmeden önce onay: "İptal" denirse hiçbir şey olmaz.
    if (deletingId || !window.confirm(`"${title}" etkinliği silinsin mi? Bu işlem geri alınamaz.`)) return;
    setDeletingId(id);
    try {
      await deleteEvent(id); // önce API, sonra listeden çıkar (Context)
      setMessage({ text: `"${title}" silindi.`, ok: true });
    } catch (err) {
      // 403'te "Bu etkinlik size ait değil."; liste değişmez.
      setMessage({ text: getErrorMessage(err), ok: false });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <PageLayout title="Etkinlik Yönetimi">
      <Link className="btn-guncelle yeni-etkinlik" to="/admin/new">+ Yeni etkinlik</Link>

      {message && (
        <p id="form-message" className={message.ok ? "basarili" : "hatali"} role={message.ok ? "status" : "alert"}>
          {message.text}
        </p>
      )}

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : events.length === 0 ? (
        <p className="bulunamadi">Henüz etkinlik yok. "+ Yeni etkinlik" ile ekleyebilirsiniz.</p>
      ) : (
        <table className="yonetim-tablosu">
          <thead>
            <tr>
              <th scope="col">Etkinlik</th>
              <th scope="col">Tarih</th>
              <th scope="col">Kategori</th>
              <th scope="col">İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => {
              // Düğmeler sadece sahibine. Gizlemek arayüzü sadeleştirir; asıl kontrol backend'de (403).
              const mine = e.owner === user?._id;
              return (
                <tr key={e._id}>
                  <td data-label="Etkinlik">
                    <Link to={`/events/${e._id}`}>{e.title}</Link>
                  </td>
                  <td data-label="Tarih">{formatDate(e.date)}</td>
                  <td data-label="Kategori">{e.category}</td>
                  <td data-label="İşlemler">
                    {mine ? (
                      <div className="tablo-aksiyonlar">
                        <Link className="btn-guncelle" to={`/admin/edit/${e._id}`}>Düzenle</Link>
                        <button type="button" className="btn-sil" disabled={deletingId === e._id}
                          onClick={() => remove(e._id, e.title)}>
                          {deletingId === e._id ? "Siliniyor…" : "Sil"}
                        </button>
                      </div>
                    ) : (
                      <span className="baskasinin">Başka kullanıcının</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </PageLayout>
  );
}

export default AdminPage;
