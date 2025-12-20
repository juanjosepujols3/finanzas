import "dotenv/config";
import express from "express";
import cors from "cors";
import healthRouter from "./routes/health.js";

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(healthRouter);

app.get("/", (req, res) => {
  res.json({ name: "finanzas-backend", status: "ok" });
});

app.listen(port, () => {
  console.log(`API running on port ${port}`);
});
