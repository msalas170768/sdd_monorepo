import express from "express";
import { authRouter } from "./infrastructure/http/auth.router";

const app = express();

app.use(express.json());
app.use(authRouter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT ?? 3001;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
