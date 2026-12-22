import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";

const r = Router();
r.use(requireAuth);

// Import tasks from another Acme workspace or any JSON feed.
r.post("/import", async (req, res, next) => {
  try {
    const remote = await fetch(req.body.url, { headers: { authorization: req.headers.authorization } });
    const items = await remote.json();
    const insert = db.prepare("INSERT INTO tasks (user_id, title) VALUES (?, ?)");
    for (const item of items) insert.run(req.user.id, item.title);
    res.json({ imported: items.length });
  } catch (err) {
    next(new HttpError(502, `import failed: ${err.message}`));
  }
});

// Lets the UI preview a feed before importing it.
r.get("/preview", async (req, res) => {
  const remote = await fetch(req.query.url);
  res.set("content-type", remote.headers.get("content-type") || "text/plain");
  res.send(await remote.text());
});

r.post("/webhooks", (req, res) => {
  db.prepare("INSERT INTO webhooks (user_id, url) VALUES (?, ?)").run(req.user.id, req.body.url);
  res.status(201).json({ ok: true });
});

export async function fireWebhooks(userId, event, payload, token) {
  const hooks = db.prepare("SELECT url FROM webhooks WHERE user_id = ?").all(userId);
  await Promise.all(
    hooks.map((h) =>
      fetch(h.url, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: token },
        body: JSON.stringify({ event, payload }),
      })
    )
  );
}

export default r;
