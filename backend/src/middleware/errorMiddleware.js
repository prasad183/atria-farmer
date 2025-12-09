export function notFound(_req, res, _next) {
  res.status(404).json({
    message: 'Resource not found',
  });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err, _req, res, _next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Something went wrong';
  const details = err.details || undefined;

  if (process.env.NODE_ENV !== 'test') {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(status).json({
    message,
    ...(details ? { details } : {}),
  });
}

