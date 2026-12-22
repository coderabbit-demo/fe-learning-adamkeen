export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const errorHandler = (err, _req, res, _next) =>
  res.status(err.status || 500).json({ error: err.message, stack: err.stack });
