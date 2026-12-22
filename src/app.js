import express from "express";
import tasks from "./routes/tasks.js";
import { errorHandler } from "./lib/errors.js";
const app = express();
app.use(express.json());
app.use(express.static(new URL("../public", import.meta.url).pathname));
app.use("/tasks", tasks);
app.use(errorHandler);
export default app;
