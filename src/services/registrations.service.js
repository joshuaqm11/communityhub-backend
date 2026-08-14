const Event = require('../models/Event');
const Registration = require('../models/Registration');
const ApiError = require('../utils/ApiError');

/**
 * Inscribe a un usuario en una actividad.
 *
 * Nota de diseño: MongoDB standalone (sin replica set) no soporta
 * transacciones multi-documento, que es la configuración típica en un
 * entorno de desarrollo/estudiante. En vez de una transacción, se usa
 * una reserva atómica de cupo (findOneAndUpdate con condición sobre
 * registeredCount < capacity) seguida de una acción compensatoria si
 * el paso siguiente falla. Esto evita la sobre-inscripción por
 * condición de carrera sin requerir un clúster con réplicas.
 *
 * También se contempla que el usuario ya tenga un Registration previo
 * en estado "cancelled" para ese evento: como el índice único es sobre
 * (user, event) sin importar el status, reinscribirse reutiliza y
 * actualiza ese mismo documento en lugar de crear uno nuevo.
 */
const registerUserToEvent = async (eventId, userId) => {
  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'La actividad no existe');
  if (event.status !== 'active') {
    throw new ApiError(400, 'La actividad no está disponible para inscripciones');
  }

  const existing = await Registration.findOne({ user: userId, event: eventId });
  if (existing && existing.status === 'confirmed') {
    throw new ApiError(409, 'Ya está inscrito en esta actividad');
  }

  const reserved = await Event.findOneAndUpdate(
    { _id: eventId, status: 'active', $expr: { $lt: ['$registeredCount', '$capacity'] } },
    { $inc: { registeredCount: 1 } },
    { new: true }
  );

  if (!reserved) {
    throw new ApiError(409, 'No hay cupo disponible para esta actividad');
  }

  try {
    let registration;
    if (existing) {
      existing.status = 'confirmed';
      registration = await existing.save();
    } else {
      registration = await Registration.create({ user: userId, event: eventId, status: 'confirmed' });
    }
    return registration.populate('event');
  } catch (error) {
    // Compensación: si falló el registro después de reservar el cupo,
    // se libera el cupo reservado para no dejar el contador inconsistente.
    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } });
    throw error;
  }
};

/**
 * Cancela la inscripción confirmada de un usuario en una actividad.
 */
const cancelRegistration = async (eventId, userId) => {
  const registration = await Registration.findOne({ user: userId, event: eventId, status: 'confirmed' });
  if (!registration) {
    throw new ApiError(404, 'No tiene una inscripción activa en esta actividad');
  }

  registration.status = 'cancelled';
  await registration.save();

  await Event.findOneAndUpdate(
    { _id: eventId, registeredCount: { $gt: 0 } },
    { $inc: { registeredCount: -1 } }
  );

  return registration;
};

module.exports = { registerUserToEvent, cancelRegistration };
