export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const errorHandler = (err, _req, res, _next) => {
  // Only expose messages for errors we raised on purpose.
  const status = err.status || 500;
  res.status(status).json({ error: err instanceof HttpError ? err.message : "internal error" });
};
