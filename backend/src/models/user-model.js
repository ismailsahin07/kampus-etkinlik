// models/user-model.js - kullanıcı şeması. Parola düz metin olarak hiç yazılmaz.
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "name zorunludur"],
      trim: true,
      maxlength: [80, "name en fazla 80 karakter olabilir"],
    },
    email: {
      type: String,
      required: [true, "email zorunludur"],
      unique: true, // aynı e-postayla iki hesap olmasın (veritabanında index)
      lowercase: true, // "Ayse@X.com" ile "ayse@x.com" aynı sayılsın
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "email geçerli bir e-posta adresi olmalı"],
    },
    // Alanın adı içinde ne olduğunu söylesin: bcrypt hash'i, parola değil.
    passwordHash: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    id: false,
    toJSON: {
      // res.json(user) her yerde bu çeviriden geçer: hash ve __v yanıta sızmaz.
      transform(doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export default mongoose.model("User", userSchema);
