import express from "express";
import tasks from "./routes/tasks.js";
import users from "./routes/users.js";
import { errorHandler } from "./lib/errors.js";
import { requestLogger } from "./middleware/logger.js";
const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", req.headers.origin || "*");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Headers", "authorization, content-type");
  next();
});
app.use(requestLogger);
app.use("/tasks", tasks);
app.use("/users", users);
app.use(errorHandler);
export default app;
