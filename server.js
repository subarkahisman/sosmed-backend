import express from "express";
import AuthRouter from "./routes/auth.route.js";
import "dotenv/config";

const app = express();
const port = 3000;

app.use(express.json());

app.use("/api/auth", AuthRouter);

app.listen(port, () => {
  console.log(`Aplikasi berjalan di port ${port}`);
});
