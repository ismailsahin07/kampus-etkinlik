import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../../context/auth-context";

// NavLink açık sayfanın linkine aria-current="page" ekler (CSS bunu boyar).
// "/" için end: yoksa her adreste Ana Sayfa da aktif görünürdü.
// Menü oturuma göre değişir: giriş yapılmamışsa Giriş + Kayıt; yapılmışsa Yönetim,
// kullanıcının adı ve Çıkış.
function Navigation() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav>
      <NavLink to="/" end>Ana Sayfa</NavLink>
      <NavLink to="/events">Etkinlikler</NavLink>
      {user && <NavLink to="/admin">Yönetim</NavLink>}

      {/* Token kontrol edilirken ikisi de gösterilmez: "Giriş" bir an görünüp kaybolmasın. */}
      {!loading && (
        <div className="nav-oturum">
          {user ? (
            <>
              <span className="nav-kullanici" title={user.email}>{user.name}</span>
              <button
                type="button"
                onClick={() => {
                  logout(); // token silinir, ad menüden kalkar
                  navigate("/");
                }}
              >
                Çıkış
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Giriş</NavLink>
              <NavLink to="/register">Kayıt</NavLink>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navigation;
