import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 3000;

// Token'lar JWT_SECRET ile imzalanır; kodda yedek değer yok. Eksikse hemen dur,
// yoksa unutulduğu ancak ilk girişte fark edilir.
const missing = ["JWT_SECRET", "JWT_EXPIRES_IN"].filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`.env'de eksik: ${missing.join(", ")} (örnek için .env.example)`);
  process.exit(1);
}

// Önce veritabanı, sonra sunucu: bağlantı yoksa istek kabul edilmez.
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server ${PORT} portunda çalışıyor`);
    });
  })
  .catch((err) => {
    console.error("MongoDB bağlantısı kurulamadı:", err.message);
    process.exit(1);
  });
