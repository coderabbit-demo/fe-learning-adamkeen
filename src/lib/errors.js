export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
// Return errors as { error: { message } } so clients can add fields later.
export const errorHandler = (err, _req, res, _next) =>
  res.status(err.status || 500).json({ error: { message: err.message } });
