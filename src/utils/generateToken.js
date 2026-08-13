const jwt = require('jsonwebtoken');

/**
 * Genera un JWT firmado que contiene el id del usuario.
 * La expiración se controla con JWT_EXPIRES_IN (por defecto 7 días).
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;
