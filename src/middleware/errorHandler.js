function notFound(req, res, next) {
  res.status(404).json({ message: `Not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "Image must be 5MB or smaller" });
  }
  const cloudinaryMessage = err?.error?.message;
  const status = err.status || (err.http_code === 499 ? 504 : 500);
  res.status(status).json({
    message: err.message || cloudinaryMessage || "Internal server error",
  });
}

module.exports = { notFound, errorHandler };
