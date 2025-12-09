export default function errorHandler(err, _req, res, _next) {
  // eslint-disable-next-line no-console
  console.error('💥 Error:', err);
  res.status(err.status || 500).json({ error: err.message || 'server error' });
}

