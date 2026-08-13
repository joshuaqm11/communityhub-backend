/**
 * Se ejecuta cuando ninguna ruta coincide con la solicitud.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Ruta no encontrada - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Manejador de errores centralizado. Nunca expone detalles internos
 * de MongoDB/Mongoose directamente al cliente.
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Error interno del servidor';

  // Errores de validación de Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // Clave duplicada (por ejemplo, email ya registrado)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = `El valor ingresado para "${field}" ya está en uso`;
  }

  // ObjectId inválido
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Identificador inválido';
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = { notFound, errorHandler };
