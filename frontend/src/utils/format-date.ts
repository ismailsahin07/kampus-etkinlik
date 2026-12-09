// API tarihi "GG-AA-YYYY" verir ve öyle bekler; <input type="date"> ise "YYYY-AA-GG" ister.

/** API → tarih kutusu: "15-10-2026" → "2026-10-15" (formu doldururken). */
export function apiDateToInput(date: string): string {
  return date.split("-").reverse().join("-");
}

/** Tarih kutusu → API: "2026-10-15" → "15-10-2026" (API'ye gönderirken). */
export function inputDateToApi(date: string): string {
  return date.split("-").reverse().join("-");
}

/** "15-10-2026" → "15 Ekim 2026" */
export function formatDate(date: string): string {
  const [day, month, year] = date.split("-").map(Number);
  if (!day || !month || !year) return date;
  return new Date(year, month - 1, day).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
