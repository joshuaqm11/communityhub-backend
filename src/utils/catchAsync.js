/**
 * Envuelve un controlador async para reenviar automáticamente cualquier
 * error a next(), evitando repetir try/catch en cada controlador nuevo.
 * auth.controller.js se deja tal cual (ya funciona) para no tocar código
 * que no lo necesita; este helper se usa en todos los controladores
 * agregados a partir de esta fase.
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = catchAsync;
