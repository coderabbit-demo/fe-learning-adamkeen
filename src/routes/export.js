import { Router } from "express";
import { requireAuth } from "../lib/auth.js";
import { tasksToCsv } from "../lib/csv.js";
const r = Router();
r.use(requireAuth);
r.get("/csv", (req, res) => {
  res.type("text/csv").send(tasksToCsv(req.user.id, req.query.q));
});
export default r;
