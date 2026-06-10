import express from "express";
import cors from "cors";

import challenge06Router from './modules/challenge06/routes/challenge06.routes'

const app = express();

app.use(cors());
app.use(express.json());

app.use(
  "/api/challenge06",
  challenge06Router
);

app.get("/health", (_, res) => {
  res.json({
    status: "ok"
  });
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});