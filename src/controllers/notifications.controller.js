const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');

/**
 * @desc    Listar mis notificaciones (opcionalmente filtradas por leídas)
 * @route   GET /api/notifications?read=false
 * @access  Privado
 */
const listNotifications = catchAsync(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.read === 'true') filter.read = true;
  if (req.query.read === 'false') filter.read = false;

  const notifications = await Notification.find(filter)
    .populate('event', 'title date')
    .sort('-createdAt');
  const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });

  res.status(200).json({ success: true, data: { notifications, unreadCount } });
});

/**
 * @desc    Marcar una notificación como leída
 * @route   PATCH /api/notifications/:id/read
 * @access  Privado
 */
const markNotificationRead = catchAsync(async (req, res) => {
  const notification = await Notification.findOne({ _id: req.params.id, user: req.user._id });
  if (!notification) throw new ApiError(404, 'La notificación no existe');

  notification.read = true;
  await notification.save();

  res.status(200).json({ success: true, data: { notification } });
});

module.exports = { listNotifications, markNotificationRead };
