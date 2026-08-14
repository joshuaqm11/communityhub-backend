const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'El título es obligatorio'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    date: {
      type: Date,
      required: [true, 'La fecha es obligatoria'],
      validate: {
        validator(value) {
          // No permitir fechas pasadas al crear/editar la actividad.
          return value >= new Date(new Date().toDateString());
        },
        message: 'No se permiten fechas pasadas',
      },
    },
    time: {
      type: String,
      required: [true, 'La hora es obligatoria'],
    },
    location: {
      type: String,
      required: [true, 'La ubicación es obligatoria'],
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, 'La capacidad máxima es obligatoria'],
      min: [0, 'La capacidad no puede ser negativa'],
    },
    // Contador cacheado de inscripciones confirmadas. Se mantiene con
    // incrementos/decrementos atómicos (ver registrations.service.js) en
    // vez de calcularlo con un COUNT en cada consulta: permite reservar
    // cupo de forma atómica (findOneAndUpdate con condición) y evitar
    // sobre-inscripción por condición de carrera.
    registeredCount: {
      type: Number,
      default: 0,
      min: [0, 'La cantidad de inscritos no puede ser negativa'],
    },
    image: {
      type: String,
      default: null,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'cancelled', 'finished'],
      default: 'active',
    },
  },
  { timestamps: true }
);

eventSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Event', eventSchema);
