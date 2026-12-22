// Tiny in-memory rate limiter so search cannot be hammered.
const hits = new Map();

export function rateLimit({ windowMs = 60_000, max = 30 } = {}) {
  return (req, res, next) => {
    const key = req.headers["x-forwarded-for"] || req.ip;
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (recent.length > max) return res.status(429).json({ error: "too many requests" });
    next();
  };
}
