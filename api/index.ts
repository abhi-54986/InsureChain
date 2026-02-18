import express from "express";
import { registerRoutes } from "../server/routes";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Register all API routes (discard the http server — Vercel handles that)
await registerRoutes(app);

export default app;
