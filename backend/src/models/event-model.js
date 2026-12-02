// models/event-model.js - etkinlik şeması: alanlar, kurallar ve JSON çıktısı
import mongoose from "mongoose";
import { formatDate, parseDate } from "../utils/date.js";

export const CATEGORIES = ["Seminer", "Atölye", "Söyleşi", "Fuar"];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "title zorunludur"],
      trim: true,
      minlength: [3, "title en az 3 karakter olmalı"],
      maxlength: [80, "title en fazla 80 karakter olabilir"],
    },
    category: {
      type: String,
      required: [true, "category zorunludur"],
      trim: true,
      enum: {
        values: CATEGORIES,
        message: `category şunlardan biri olmalı: ${CATEGORIES.join(", ")}`,
      },
    },
    date: {
      type: Date, // veritabanında gerçek tarih; API'de "GG-AA-YYYY"
      required: [true, "date zorunludur"],
      set: parseDate, // "15-10-2026" → Date
      get: formatDate, // Date → "15-10-2026"
      cast: "date GG-AA-YYYY biçiminde geçerli bir tarih olmalı (ör. 20-12-2026)",
    },
    time: {
      type: String, // "SS:DD"
      required: [true, "time zorunludur"],
      trim: true,
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, "time SS:DD biçiminde olmalı"],
    },
    location: {
      type: String,
      required: [true, "location zorunludur"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "description zorunludur"],
      trim: true,
      minlength: [10, "description en az 10 karakter olmalı"],
    },
    capacity: {
      type: Number,
      required: [true, "capacity zorunludur"],
      cast: "capacity sayı olmalı",
      min: [1, "capacity en az 1 olmalı"],
      max: [5000, "capacity en fazla 5000 olabilir"],
      validate: {
        validator: Number.isInteger,
        message: "capacity tam sayı olmalı",
      },
    },
    image: {
      type: String, // afiş isteğe bağlı
      trim: true,
    },
    // Etkinliği oluşturan kullanıcı. Body'den değil, token'dan gelir (event-controller).
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "owner zorunludur"],
    },
  },
  {
    timestamps: true, // createdAt ve updatedAt otomatik
    id: false, // yanıtta MongoDB'nin _id'si kalır, ayrıca "id" kopyası eklenmez
    toJSON: { getters: true, versionKey: false }, // date yanıtta "GG-AA-YYYY"
  },
);

export default mongoose.model("Event", eventSchema);
