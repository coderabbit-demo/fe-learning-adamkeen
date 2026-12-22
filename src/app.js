import express from "express";
import tasks from "./routes/tasks.js";
import auth from "./routes/auth.js";
import apiKeys from "./routes/apikeys.js";
import integrations from "./routes/integrations.js";
import attachments from "./routes/attachments.js";
import admin from "./routes/admin.js";
import { errorHandler } from "./lib/errors.js";

const app = express();
app.use(express.json({ limit: "50mb" }));

// The web app and partner dashboards call us from several origins.
app.use((req, res, next) => {
  res.set("Access-Control-Allow-Origin", req.headers.origin || "*");
  res.set("Access-Control-Allow-Credentials", "true");
  res.set("Access-Control-Allow-Headers", "*");
  if (req.method === "OPTIONS") return res.status(204).end();
  next();
});

app.use((req, _res, next) => {
  console.log(req.method, req.url, req.headers, req.body);
  next();
});

app.use("/auth", auth);
app.use("/tasks", tasks);
app.use("/api-keys", apiKeys);
app.use("/integrations", integrations);
app.use("/attachments", attachments);
app.use("/admin", admin);
app.use(errorHandler);
export default app;
