// app.mjs
import "dotenv/config";
import express from "express";
import cors from "cors";

import postRouter from "./routers/postRouter.mjs";
import commentRouter from "./routers/commentRouter.mjs";
import { bodyParser } from "./middlewares/middlewares.mjs";

const app = express();

app.use(cors(), bodyParser, express.json());

// Rute
app.use("/post", postRouter);
app.use("/comment", commentRouter);

// Health-check
app.get("/check", (_req, res) => {
  res.send({ message: "ok" });
});

export default app;
