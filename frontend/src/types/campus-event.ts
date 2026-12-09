// Bir etkinliğin "tarifi": API'nin (GET /events) döndürdüğü nesneyle aynı.

// Kategori sadece bu 4 değerden biri olabilir (union type).
export type Category = "Seminer" | "Atölye" | "Söyleşi" | "Fuar";

// Filtre ve form aynı listeyi kullanır (backend'deki enum ile aynı).
export const categories: Category[] = ["Seminer", "Atölye", "Söyleşi", "Fuar"];

export interface CampusEvent {
  _id: string; // MongoDB kimliği: "id" değil "_id"
  owner: string; // etkinliği oluşturan kullanıcının _id'si
  title: string;
  category: Category;
  capacity: number;
  date: string; // API biçimi "GG-AA-YYYY", ör. "15-10-2026"
  time: string; // "SS:DD"
  location: string;
  description: string;
  image?: string; // afiş isteğe bağlı
  createdAt?: string;
  updatedAt?: string;
}

// POST / PATCH gövdesi. _id ve tarihleri MongoDB verir; owner'ı backend token'dan belirler,
// frontend göndermez.
export type CampusEventInput = Omit<CampusEvent, "_id" | "owner" | "createdAt" | "updatedAt">;
