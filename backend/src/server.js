import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 3000;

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
