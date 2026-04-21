import dotenv from "dotenv";
import { createApp } from "./app.js";

dotenv.config();

const app = createApp();
const port = Number(process.env.PORT ?? "3001");

app.listen(port, () => {
  console.log(`Acordes backend running on http://localhost:${port}`);
});

