import { useState } from "react";
import { Link } from "react-router";
import { hasErrors, invalidProps, validateForgot } from "../utils/validation";
import PageLayout from "../components/layout/PageLayout";
import Field from "../components/forms/Field";

// Backend'de şifre sıfırlama yok: sayfa sadece arayüz. Kayıtlı olup olmadığı söylenmez
// (giriş formundaki gibi, kimin kayıtlı olduğu anlaşılmasın).
function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sentTo, setSentTo] = useState("");

  const errors = submitted ? validateForgot(email) : {};

  return (
    <PageLayout title="Şifremi Unuttum">
      <p>Kayıtlı e-posta adresinizi yazın, şifre yenileme bağlantısı gönderelim.</p>

      <form
        className="etkinlik-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(true);
          if (hasErrors(validateForgot(email))) return;
          setSentTo(email.trim());
        }}
      >
        <Field id="email" label="E-posta" error={errors.email}>
          <input type="email" id="email" name="email" autoComplete="email" value={email}
            onChange={(e) => { setEmail(e.target.value); setSentTo(""); }}
            {...invalidProps("email", errors.email)} />
        </Field>

        {sentTo && (
          <p id="form-message" className="basarili" role="status">
            {sentTo} ile kayıtlı bir hesap varsa şifre yenileme bağlantısı gönderilecek.
          </p>
        )}

        <button type="submit">Bağlantı gönder</button>
      </form>

      <p className="form-linkler">
        <Link to="/login">← Girişe dön</Link>
      </p>
    </PageLayout>
  );
}

export default ForgotPasswordPage;
