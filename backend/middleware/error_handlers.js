function not_found(req, res) {
  res.status(404).json({ success: false, message: 'Route not found.' });
}

function error_handler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: 'Validation failed.', errors: messages });
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value';
    return res.status(409).json({ success: false, message: `${field} is already registered.` });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'A supplied identifier or value is invalid.' });
  }

  console.error('[ERROR]', error.message);
  return res.status(500).json({ success: false, message: 'An unexpected server error occurred.' });
}

module.exports = { not_found, error_handler };
