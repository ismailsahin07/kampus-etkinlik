// Sayfanın kendi isteği için üç durum: yükleniyor, hata, veri.
// key değişince istek yeniden atılır (ör. adresteki id ya da arama metni).
import { useEffect, useEffectEvent, useState } from "react";
import { errorStatus, getErrorMessage } from "../api/client";

interface Result<T> {
  key: string;
  data?: T;
  error: string;
  status?: number; // hata durum kodu (404 → "bulunamadı" ekranı); sunucuya ulaşılamadıysa yok
}

/**
 * @param key   null ise istek atılmaz. Değişince yeni istek atılır.
 * @param load  isteği atan fonksiyon (servisten)
 * @param delay ms; aramada her tuşta değil, yazma bitince istek atılsın diye
 */
export function useRequest<T>(key: string | null, load: () => Promise<T>, delay = 0) {
  const [result, setResult] = useState<Result<T> | null>(null);
  const run = useEffectEvent(load); // en güncel load; effect'i yeniden tetiklemez

  useEffect(() => {
    if (key === null) return;
    let active = true; // eski istek geç dönerse yeni sonucun üstüne yazmasın
    const timer = setTimeout(() => {
      run()
        .then((data) => {
          if (active) setResult({ key, data, error: "" });
        })
        .catch((err) => {
          if (active) setResult({ key, error: getErrorMessage(err), status: errorStatus(err) });
        });
    }, delay);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [key, delay]);

  // Sonuç başka bir key'e aitse (ör. arama değişti) yeni yanıt gelene kadar "yükleniyor".
  const done = key !== null && result?.key === key;
  return {
    data: done ? result.data : undefined,
    loading: key !== null && !done,
    error: done ? result.error : "",
    status: done ? result.status : undefined,
  };
}
