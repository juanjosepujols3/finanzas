import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import healthRouter from "./routes/health.js";
import accountsRouter from "./routes/accounts.js";
import categoriesRouter from "./routes/categories.js";
import transactionsRouter from "./routes/transactions.js";

const app = express();
const port = process.env.PORT || 4000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webDist = path.join(__dirname, "..", "web", "dist");

app.use(cors());
app.use(express.json());
app.use(healthRouter);
app.use("/api/accounts", accountsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/transactions", transactionsRouter);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(webDist));
  app.get("*", (req, res) => {
    res.sendFile(path.join(webDist, "index.html"));
  });
}

app.get("/", (req, res) => {
  res.json({ name: "finanzas-backend", status: "ok" });
});

app.listen(port, () => {
  console.log(`API running on port ${port}`);
});
