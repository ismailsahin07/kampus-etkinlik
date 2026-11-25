// npm run seed - data/seed-events.js'teki 6 etkinliği MongoDB'ye yükler.
// Önce koleksiyon boşaltılır, sonra eklenir: kaç kez çalışırsa çalışsın 6 kayıt kalır.
import "dotenv/config";

import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Event from "./models/event-model.js";
import { seedEvents } from "./data/seed-events.js";

async function seed() {
  await connectDB();

  const { deletedCount } = await Event.deleteMany({});
  // "event-1" gibi eski id'ler atılır; MongoDB her kayda kendi _id'sini verir.
  const docs = await Event.insertMany(seedEvents.map(({ id, ...rest }) => rest));

  const total = await Event.countDocuments();
  console.log(`${deletedCount} kayıt silindi, ${docs.length} kayıt eklendi. Toplam: ${total}`);
}

seed()
  .catch((err) => {
    console.error("Seed başarısız:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
