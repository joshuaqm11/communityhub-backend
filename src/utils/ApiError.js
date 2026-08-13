/**
 * Error controlado con código de estado HTTP asociado.
 * Se usa en controladores y middleware para generar respuestas
 * de error consistentes: { success: false, message }.
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = ApiError;
