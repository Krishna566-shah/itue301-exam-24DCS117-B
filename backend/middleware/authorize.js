function authorize(...allowed_roles) {
  return function authorize_role(req, res, next) {
    if (!req.user || !allowed_roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'You do not have permission to perform this action.' });
    }
    return next();
  };
}

module.exports = authorize;
