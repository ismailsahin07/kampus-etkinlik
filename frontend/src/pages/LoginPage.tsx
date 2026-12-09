import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/auth-context";
import { errorStatus, getErrorMessage } from "../api/client";
import { hasErrors, invalidProps, validateLogin } from "../utils/validation";
import PageLayout from "../components/layout/PageLayout";
import Field from "../components/forms/Field";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  // Korumalı bir sayfadan yönlendirildiyse girişten sonra oraya dönülür; yoksa yönetim.
  const from: string | undefined = useLocation().state?.from;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");

  const errors = submitted ? validateLogin(email, password) : {};

  async function handleSubmit() {
    setSubmitted(true);
    if (sending || hasErrors(validateLogin(email, password))) return;
    setSending(true); // istek sürerken düğme kilitli
    setFailure("");
    try {
      await login(email.trim(), password);
      navigate(from ?? "/admin", { replace: true });
    } catch (err) {
      // Hangisinin yanlış olduğu söylenmez; form temizlenmez.
      setFailure(errorStatus(err) === 401 ? "E-posta ya da şifre hatalı." : getErrorMessage(err));
      setSending(false);
    }
  }

  return (
    <PageLayout title="Giriş Yap">
      <form
        className="etkinlik-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        {failure ? (
          <p id="form-message" className="hatali" role="alert">{failure}</p>
        ) : (
          from && (
            <p id="form-message" role="status">Bu sayfayı görmek için giriş yapın.</p>
          )
        )}

        <Field id="email" label="E-posta" error={errors.email}>
          <input type="email" id="email" name="email" autoComplete="email" value={email}
            onChange={(e) => { setEmail(e.target.value); setFailure(""); }}
            {...invalidProps("email", errors.email)} />
        </Field>

        <Field id="password" label="Şifre" error={errors.password}>
          <input type="password" id="password" name="password" autoComplete="current-password" value={password}
            onChange={(e) => { setPassword(e.target.value); setFailure(""); }}
            {...invalidProps("password", errors.password)} />
        </Field>

        <button type="submit" disabled={sending}>{sending ? "Giriş yapılıyor…" : "Giriş yap"}</button>
      </form>

      <p className="form-linkler">
        <Link to="/forgot-password">Şifremi unuttum</Link>
        <Link to="/register">Hesabın yok mu? Kayıt ol</Link>
      </p>
    </PageLayout>
  );
}

export default LoginPage;
