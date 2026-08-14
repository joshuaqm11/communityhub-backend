const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Actividad relacionada (cuando aplica, ej. recordatorios). Permite
    // que la Lambda de recordatorios verifique si ya existe una
    // notificación para este (user, event) antes de crear una nueva,
    // evitando duplicados.
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['reminder', 'update', 'system'],
      default: 'system',
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Acelera la verificación de duplicados que hará la Lambda de
// recordatorios: "¿ya existe una notificación de este tipo para este
// usuario y esta actividad?".
notificationSchema.index({ user: 1, event: 1, type: 1 });

// Pensado para ser poblado tanto por la API como por la futura
// función AWS Lambda (recordatorios de actividades próximas).
module.exports = mongoose.model('Notification', notificationSchema);
