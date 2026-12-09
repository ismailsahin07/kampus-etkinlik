/// <reference types="vite/client" />

// .env'deki değişkenlerin tipi: import.meta.env.VITE_API_BASE_URL metin olarak gelir.
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
