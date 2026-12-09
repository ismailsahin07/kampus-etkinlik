import { useRef, useState } from "react";
import { Link } from "react-router";
import { categories, type CampusEvent, type CampusEventInput, type Category } from "../../types/campus-event";
import { getErrorMessage } from "../../api/client";
import { apiDateToInput, inputDateToApi } from "../../utils/format-date";
import {
  hasErrors,
  invalidProps,
  validateEvent,
  type EventFormValues,
} from "../../utils/validation";
import Field from "./Field";

interface EventFormProps {
  initial?: CampusEvent; // Güncelle sayfası doldurulmuş gelir, Ekle boş
  submitLabel: string;
  // Sayfa isteği atar (Context → API). Hata fırlatırsa form mesajı gösterir, yazılanlar kalır.
  onSubmit: (input: CampusEventInput) => Promise<void>;
}

const empty: EventFormValues = {
  title: "",
  category: "",
  date: "",
  time: "",
  location: "",
  capacity: "",
  description: "",
};

// API tarihi "GG-AA-YYYY"; tarih kutusu "YYYY-AA-GG" ister, yoksa kutu boş görünür.
function toValues(e: CampusEvent): EventFormValues {
  return {
    title: e.title,
    category: e.category,
    date: apiDateToInput(e.date),
    time: e.time,
    location: e.location,
    capacity: String(e.capacity),
    description: e.description,
  };
}

// Form ne yapılacağını bilmez; geçerli veriyi onSubmit ile sayfaya verir.
// Ekle ve Güncelle sayfaları aynı formu kullanır.
function EventForm({ initial, submitLabel, onSubmit }: EventFormProps) {
  const [values, setValues] = useState(initial ? toValues(initial) : empty);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  // Çift gönderim kilidi: state bir sonraki çizime kadar eski kalabilir, ref hemen değişir.
  const sendingRef = useRef(false);

  // Hatalar state değil: ilk "Kaydet"ten sonra her tuşta yeniden hesaplanır.
  const errors = submitted ? validateEvent(values, initial === undefined) : {};

  function set(name: keyof EventFormValues, value: string) {
    setValues((v) => ({ ...v, [name]: value }));
  }

  async function handleSubmit() {
    setSubmitted(true);
    if (sendingRef.current || hasErrors(validateEvent(values, initial === undefined))) return;
    sendingRef.current = true;
    setSending(true); // istek sürerken düğme kilitli: iki tık = tek etkinlik
    setFailure("");
    try {
      // API'nin beklediği gövde: kontenjan sayı, tarih GG-AA-YYYY. owner gönderilmez.
      await onSubmit({
        title: values.title.trim(),
        category: values.category as Category,
        date: inputDateToApi(values.date),
        time: values.time,
        location: values.location.trim(),
        capacity: Number(values.capacity),
        description: values.description.trim(),
        ...(initial?.image ? { image: initial.image } : {}),
      });
      // Başarılı: sayfa yönetime geçer; düğme kilitli kalır.
    } catch (err) {
      // 400, 401, 403…: mesaj formun üstünde, yazılanlar silinmez; düzeltip yeniden gönderilebilir.
      setFailure(getErrorMessage(err));
      sendingRef.current = false;
      setSending(false);
    }
  }

  return (
    <form
      className="etkinlik-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
    >
      {failure && <p id="form-message" className="hatali" role="alert">{failure}</p>}

      <Field id="title" label="Etkinlik Adı" error={errors.title}>
        <input type="text" id="title" name="title" placeholder="Örn. Kariyer Günleri 2026" maxLength={80}
          value={values.title} onChange={(e) => set("title", e.target.value)}
          {...invalidProps("title", errors.title)} />
      </Field>

      <Field id="category" label="Kategori" error={errors.category}>
        <select id="category" name="category" value={values.category}
          onChange={(e) => set("category", e.target.value)}
          {...invalidProps("category", errors.category)}>
          <option value="">Seçiniz</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Field>

      <Field id="date" label="Tarih" error={errors.date}>
        <input type="date" id="date" name="date" value={values.date}
          onChange={(e) => set("date", e.target.value)}
          {...invalidProps("date", errors.date)} />
      </Field>

      <Field id="time" label="Saat" error={errors.time}>
        <input type="time" id="time" name="time" value={values.time}
          onChange={(e) => set("time", e.target.value)}
          {...invalidProps("time", errors.time)} />
      </Field>

      <Field id="location" label="Yer" error={errors.location}>
        <input type="text" id="location" name="location" placeholder="Örn. A Blok Konferans" value={values.location}
          onChange={(e) => set("location", e.target.value)}
          {...invalidProps("location", errors.location)} />
      </Field>

      <Field id="capacity" label="Kontenjan" error={errors.capacity}>
        <input type="number" id="capacity" name="capacity" min={1} max={5000} value={values.capacity}
          onChange={(e) => set("capacity", e.target.value)}
          {...invalidProps("capacity", errors.capacity)} />
      </Field>

      <Field id="description" label="Açıklama" error={errors.description}>
        <textarea id="description" name="description" rows={4} value={values.description}
          onChange={(e) => set("description", e.target.value)}
          {...invalidProps("description", errors.description)} />
      </Field>

      <div className="form-aksiyonlar">
        <button type="submit" disabled={sending}>{sending ? "Gönderiliyor…" : submitLabel}</button>
        <Link className="btn-geri" to="/admin">Vazgeç</Link>
      </div>
    </form>
  );
}

export default EventForm;
