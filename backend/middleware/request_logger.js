function request_logger(req, res, next) {
  const started_at = Date.now();
  const request_path = req.originalUrl.split('?')[0];

  res.on('finish', () => {
    const elapsed_ms = Date.now() - started_at;
    console.log(`[${req.method}] [${request_path}] [${res.statusCode}] [${elapsed_ms} ms]`);
  });

  next();
}

module.exports = request_logger;
