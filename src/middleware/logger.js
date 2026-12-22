export function requestLogger(req, _res, next) {
  console.log(new Date().toISOString(), req.method, req.url, JSON.stringify(req.headers), JSON.stringify(req.body));
  next();
}
