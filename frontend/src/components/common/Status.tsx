// Veri gösteren her sayfanın ortak durum yazıları: kullanıcı hiçbir durumda boş sayfaya bakmaz.

export function Loading({ text = "Yükleniyor…" }: { text?: string }) {
  return (
    <p className="durum durum-yukleniyor" role="status">
      {text}
    </p>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  return (
    <p className="durum durum-hata" role="alert">
      {message}
    </p>
  );
}
