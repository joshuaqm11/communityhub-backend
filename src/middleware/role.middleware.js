const ApiError = require('../utils/ApiError');

/**
 * Middleware de autorización basada en roles.
 * Uso: router.delete('/:id', protect, authorize('admin'), handler)
 * Debe usarse siempre después de `protect`, ya que depende de req.user.
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'No tiene permisos para realizar esta acción'));
    }
    next();
  };
};

module.exports = authorize;
