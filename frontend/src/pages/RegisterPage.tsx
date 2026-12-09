import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/auth-context";
import { register } from "../api/auth-service";
import { errorStatus, getErrorMessage } from "../api/client";
import { hasErrors, invalidProps, validateRegister } from "../utils/validation";
import PageLayout from "../components/layout/PageLayout";
import Field from "../components/forms/Field";

const empty = { name: "", email: "", password: "", password2: "" };

function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState(empty);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");

  const errors = submitted ? validateRegister(values) : {};

  function set(name: keyof typeof values, value: string) {
    setValues((v) => ({ ...v, [name]: value }));
    setFailure("");
  }

  async function handleSubmit() {
    setSubmitted(true);
    if (sending || hasErrors(validateRegister(values))) return;
    setSending(true);
    setFailure("");
    const email = values.email.trim();
    try {
      await register({ name: values.name.trim(), email, password: values.password });
    } catch (err) {
      setFailure(errorStatus(err) === 409 ? "Bu e-posta zaten kayıtlı." : getErrorMessage(err));
      setSending(false);
      return;
    }
    // Kayıt oldu: aynı bilgilerle giriş yapılır. Giriş başarısız olursa (nadiren) giriş sayfasına.
    try {
      await login(email, values.password);
      navigate("/admin", { replace: true });
    } catch {
      navigate("/login", { replace: true });
    }
  }

  return (
    <PageLayout title="Kayıt Ol">
      <form
        className="etkinlik-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        {failure && <p id="form-message" className="hatali" role="alert">{failure}</p>}

        <Field id="name" label="Ad Soyad" error={errors.name}>
          <input type="text" id="name" name="name" autoComplete="name" value={values.name}
            onChange={(e) => set("name", e.target.value)}
            {...invalidProps("name", errors.name)} />
        </Field>

        <Field id="email" label="E-posta" error={errors.email}>
          <input type="email" id="email" name="email" autoComplete="email" value={values.email}
            onChange={(e) => set("email", e.target.value)}
            {...invalidProps("email", errors.email)} />
        </Field>

        <Field id="password" label="Şifre" error={errors.password}>
          <input type="password" id="password" name="password" autoComplete="new-password" value={values.password}
            onChange={(e) => set("password", e.target.value)}
            {...invalidProps("password", errors.password)} />
        </Field>

        <Field id="password2" label="Şifre (tekrar)" error={errors.password2}>
          <input type="password" id="password2" name="password2" autoComplete="new-password" value={values.password2}
            onChange={(e) => set("password2", e.target.value)}
            {...invalidProps("password2", errors.password2)} />
        </Field>

        <button type="submit" disabled={sending}>{sending ? "Kayıt yapılıyor…" : "Kayıt ol"}</button>
      </form>

      <p className="form-linkler">
        <Link to="/login">Zaten hesabın var mı? Giriş yap</Link>
      </p>
    </PageLayout>
  );
}

export default RegisterPage;
