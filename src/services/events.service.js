const Category = require('../models/Category');
const ApiError = require('../utils/ApiError');

/**
 * Construye el filtro de Mongoose a partir de los query params de
 * GET /api/events. Ver sección "11. Búsqueda y filtros" del enunciado.
 *
 * Soporta: search (texto libre sobre title/description), category,
 * date (actividades de ese día), location (coincidencia parcial),
 * available (true = con cupo disponible y activa), organizer, status.
 */
const buildEventFilter = (query) => {
  const filter = {};

  if (query.category) filter.category = query.category;
  if (query.organizer) filter.organizer = query.organizer;
  if (query.status) filter.status = query.status;

  if (query.location) {
    filter.location = { $regex: query.location, $options: 'i' };
  }

  if (query.date) {
    const start = new Date(query.date);
    if (!Number.isNaN(start.getTime())) {
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      filter.date = { $gte: start, $lt: end };
    }
  }

  if (query.search) {
    filter.$text = { $search: query.search };
  }

  if (query.available === 'true') {
    filter.status = filter.status || 'active';
    filter.$expr = { $lt: ['$registeredCount', '$capacity'] };
  }

  return filter;
};

/**
 * Verifica que el usuario pueda modificar/eliminar una actividad.
 * Los administradores pueden operar sobre cualquier actividad; un
 * organizador solo sobre las suyas (regla explícita del enunciado:
 * "No permitir que un organizador modifique actividades de otro
 * organizador").
 */
const assertCanModifyEvent = (event, user) => {
  if (user.role === 'admin') return;
  if (String(event.organizer) !== String(user._id)) {
    throw new ApiError(403, 'No puede modificar actividades de otro organizador');
  }
};

/**
 * Valida que la categoría exista antes de asignarla a una actividad.
 * Si no se envía categoría, se permite (es opcional en el modelo).
 */
const assertCategoryExists = async (categoryId) => {
  if (!categoryId) return;
  const category = await Category.findById(categoryId).catch(() => null);
  if (!category) {
    throw new ApiError(400, 'La categoría indicada no existe');
  }
};

module.exports = { buildEventFilter, assertCanModifyEvent, assertCategoryExists };
