import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "../../context/auth-context";
import PageLayout from "../layout/PageLayout";
import { Loading } from "../common/Status";

// Giriş isteyen sayfaları (yönetim, ekleme, düzenleme) sarar.
// Düğmeyi/sayfayı gizlemek arayüzü sadeleştirir; asıl kontrol backend'dedir (401, 403).
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Token kontrolü bitmeden karar verilmez: yoksa giriş yapmış kullanıcı sayfayı
  // yenileyince /auth/me yanıtı gelmeden giriş sayfasına atılırdı.
  if (loading) {
    return (
      <PageLayout title="Yükleniyor">
        <Loading />
      </PageLayout>
    );
  }

  // Navigate render edildiği anda giriş sayfasına gönderir; girişten sonra buraya dönülür.
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return children;
}

export default ProtectedRoute;
