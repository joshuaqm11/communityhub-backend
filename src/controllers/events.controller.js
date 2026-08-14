const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Favorite = require('../models/Favorite');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { paginate, buildPaginationMeta } = require('../utils/paginate');
const { buildEventFilter, assertCanModifyEvent, assertCategoryExists } = require('../services/events.service');
const { registerUserToEvent, cancelRegistration } = require('../services/registrations.service');

/**
 * @desc    Listar actividades con búsqueda, filtros y paginación
 * @route   GET /api/events
 * @access  Público
 */
const listEvents = catchAsync(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = buildEventFilter(req.query);

  const [events, total] = await Promise.all([
    Event.find(filter)
      .populate('category', 'name')
      .populate('organizer', 'firstName lastName email')
      .sort('date')
      .skip(skip)
      .limit(limit),
    Event.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: { events, pagination: buildPaginationMeta(total, page, limit) },
  });
});

/**
 * @desc    Obtener una actividad
 * @route   GET /api/events/:id
 * @access  Público
 */
const getEvent = catchAsync(async (req, res) => {
  const event = await Event.findById(req.params.id)
    .populate('category', 'name')
    .populate('organizer', 'firstName lastName email');
  if (!event) throw new ApiError(404, 'La actividad no existe');
  res.status(200).json({ success: true, data: { event } });
});

/**
 * @desc    Crear actividad
 * @route   POST /api/events
 * @access  Organizer, Admin
 */
const createEvent = catchAsync(async (req, res) => {
  const { title, description, category, date, time, location, capacity, image } = req.body;

  await assertCategoryExists(category);

  const event = await Event.create({
    title,
    description,
    category: category || null,
    date,
    time,
    location,
    capacity,
    image: image || null,
    organizer: req.user._id,
  });

  res.status(201).json({ success: true, data: { event } });
});

/**
 * @desc    Actualizar actividad (solo el organizador dueño o un admin)
 * @route   PUT /api/events/:id
 * @access  Organizer (propio), Admin
 */
const updateEvent = catchAsync(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'La actividad no existe');

  assertCanModifyEvent(event, req.user);

  const { title, description, category, date, time, location, capacity, image, status } = req.body;

  if (category !== undefined) {
    await assertCategoryExists(category);
    event.category = category || null;
  }
  if (capacity !== undefined) {
    if (capacity < event.registeredCount) {
      throw new ApiError(400, 'La capacidad no puede ser menor a la cantidad de inscritos actuales');
    }
    event.capacity = capacity;
  }
  if (title !== undefined) event.title = title;
  if (description !== undefined) event.description = description;
  if (date !== undefined) event.date = date;
  if (time !== undefined) event.time = time;
  if (location !== undefined) event.location = location;
  if (image !== undefined) event.image = image;
  if (status !== undefined) event.status = status;

  await event.save();
  res.status(200).json({ success: true, data: { event } });
});

/**
 * @desc    Eliminar actividad (y sus inscripciones/favoritos asociados)
 * @route   DELETE /api/events/:id
 * @access  Organizer (propio), Admin
 */
const deleteEvent = catchAsync(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'La actividad no existe');

  assertCanModifyEvent(event, req.user);

  await Promise.all([
    Registration.deleteMany({ event: event._id }),
    Favorite.deleteMany({ event: event._id }),
    event.deleteOne(),
  ]);

  res.status(200).json({ success: true, message: 'Actividad eliminada correctamente' });
});

/**
 * @desc    Inscribirse en una actividad
 * @route   POST /api/events/:id/register
 * @access  Privado
 */
const registerToEvent = catchAsync(async (req, res) => {
  const registration = await registerUserToEvent(req.params.id, req.user._id);
  res.status(201).json({ success: true, data: { registration } });
});

/**
 * @desc    Cancelar inscripción
 * @route   DELETE /api/events/:id/register
 * @access  Privado
 */
const cancelEventRegistration = catchAsync(async (req, res) => {
  await cancelRegistration(req.params.id, req.user._id);
  res.status(200).json({ success: true, message: 'Inscripción cancelada correctamente' });
});

/**
 * @desc    Consultar participantes de una actividad (rol organizador
 *          sobre sus propias actividades, o admin sobre cualquiera)
 * @route   GET /api/events/:id/participants
 * @access  Organizer (propio), Admin
 */
const getEventParticipants = catchAsync(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'La actividad no existe');

  assertCanModifyEvent(event, req.user);

  const participants = await Registration.find({ event: event._id, status: 'confirmed' })
    .populate('user', 'firstName lastName email')
    .sort('-createdAt');

  res.status(200).json({ success: true, data: { participants } });
});

/**
 * @desc    Marcar actividad como favorita
 * @route   POST /api/events/:id/favorite
 * @access  Privado
 */
const addFavorite = catchAsync(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'La actividad no existe');

  try {
    const favorite = await Favorite.create({ user: req.user._id, event: event._id });
    res.status(201).json({ success: true, data: { favorite } });
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, 'Esta actividad ya está en sus favoritos');
    throw error;
  }
});

/**
 * @desc    Quitar actividad de favoritos
 * @route   DELETE /api/events/:id/favorite
 * @access  Privado
 */
const removeFavorite = catchAsync(async (req, res) => {
  const favorite = await Favorite.findOneAndDelete({ user: req.user._id, event: req.params.id });
  if (!favorite) throw new ApiError(404, 'Esta actividad no está en sus favoritos');
  res.status(200).json({ success: true, message: 'Actividad removida de favoritos' });
});

module.exports = {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  registerToEvent,
  cancelEventRegistration,
  getEventParticipants,
  addFavorite,
  removeFavorite,
};
