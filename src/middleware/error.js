export function notFound(req, res, next) {
  res.status(404);
  if (req.accepts('html')) return res.render('404', { url: req.originalUrl });
  return res.json({ error: 'Not Found' });
}

export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  const payload = { error: err.message || 'Internal Server Error' };

  // Handle Mongo duplicate key
  if (err?.code === 11000) {
    res.status(409);
    payload.error = 'Duplicate key';
    payload.fields = Object.keys(err.keyPattern || {});
    return res.json(payload);
  }

  // Joi validation
  if (err.isJoi) {
    res.status(400);
    payload.error = 'Validation error';
    payload.details = err.details.map(d => ({ message: d.message, path: d.path }));
    return res.json(payload);
  }

  res.status(status).json(payload);
}
