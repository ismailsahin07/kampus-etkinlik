// Express uygulaması: middleware'ler, route'lar ve hata yakalayıcı.
// Dinlemeye başlamak server.js'in işi; böylece uygulama tek başına da kullanılabilir.
import express from "express";

import requestLogger from "./middleware/request-logger.js";
import authRouter from "./routes/auth-routes.js";
import healthRouter from "./routes/health-routes.js";
import eventsRouter from "./routes/event-routes.js";

const app = express();

app.use(requestLogger);
app.use(express.json());

app.use("/health", healthRouter);
app.use("/auth", authRouter);
app.use("/events", eventsRouter);

// Tanımsız adres → JSON 404
app.use((req, res) => {
  res.status(404).json({ error: { message: "Adres bulunamadı" } });
});

// Hata yakalayıcı: bozuk JSON 400, beklenmeyen hata 500; sunucu çalışmaya devam eder.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: { message: "Gövde geçerli bir JSON değil" } });
  }
  console.error(err);
  res.status(500).json({ error: { message: "Sunucu hatası" } });
});

export default app;
