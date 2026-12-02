// npm run seed - bir "seed kullanıcısı" oluşturur ve data/seed-events.js'teki 6 etkinliği
// onun adına MongoDB'ye yükler. Önce etkinlikler ve kullanıcılar boşaltılır: kaç kez
// çalışırsa çalışsın 1 kullanıcı ve 6 etkinlik kalır (aynı e-posta unique hatası vermez).
import "dotenv/config";

import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Event from "./models/event-model.js";
import User from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

const SEED_USER = { name: "Seed Kullanıcısı", email: "seed@kampus-etkinlik.local" };

async function seed() {
  await connectDB();

  const { deletedCount: deletedEvents } = await Event.deleteMany({});
  const { deletedCount: deletedUsers } = await User.deleteMany({});

  // Parolanın bilinmesi gerekmiyor: her seferinde rastgele üretilir, ekrana yazılmaz.
  // Veritabanına sadece bcrypt hash'i gider.
  const password = crypto.randomBytes(24).toString("hex");
  const owner = await User.create({ ...SEED_USER, passwordHash: await bcrypt.hash(password, 10) });

  // "event-1" gibi eski id'ler atılır; MongoDB her kayda kendi _id'sini verir.
  // owner zorunlu: bütün örnek etkinlikler seed kullanıcısına ait.
  const docs = await Event.insertMany(seedEvents.map(({ id, ...rest }) => ({ ...rest, owner: owner._id })));

  console.log(`${deletedEvents} etkinlik ve ${deletedUsers} kullanıcı silindi.`);
  console.log(`Seed kullanıcısı: ${owner.email} (${owner._id})`);
  console.log(`${docs.length} etkinlik eklendi. Toplam: ${await Event.countDocuments()}`);
}

seed()
  .catch((err) => {
    console.error("Seed başarısız:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
