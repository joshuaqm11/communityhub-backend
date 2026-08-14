const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Favorite = require('../models/Favorite');
const Notification = require('../models/Notification');
const User = require('../models/User');

/**
 * Dashboard del usuario final. Sección "11. Dashboard" del enunciado.
 */
const getUserDashboard = async (userId) => {
  const now = new Date();

  const myRegistrations = await Registration.find({ user: userId, status: 'confirmed' })
    .populate('event')
    .sort('-createdAt');

  const upcomingEvents = myRegistrations
    .filter((r) => r.event && r.event.status === 'active' && r.event.date >= now)
    .map((r) => r.event);

  const history = myRegistrations
    .filter((r) => r.event && (r.event.status === 'finished' || r.event.date < now))
    .map((r) => r.event);

  const favorites = await Favorite.find({ user: userId }).populate('event').sort('-createdAt');

  const notifications = await Notification.find({ user: userId }).sort('-createdAt').limit(20);

  return {
    upcomingEvents,
    myRegistrations: myRegistrations.map((r) => r.event).filter(Boolean),
    favorites: favorites.map((f) => f.event).filter(Boolean),
    history,
    notifications,
    unreadNotifications: notifications.filter((n) => !n.read).length,
  };
};

/**
 * Dashboard del organizador.
 */
const getOrganizerDashboard = async (userId) => {
  const now = new Date();
  const myEvents = await Event.find({ organizer: userId }).sort('-createdAt');

  return {
    myEvents,
    upcomingEvents: myEvents.filter((e) => e.status === 'active' && e.date >= now),
    cancelledEvents: myEvents.filter((e) => e.status === 'cancelled'),
    totalParticipants: myEvents.reduce((sum, e) => sum + e.registeredCount, 0),
    availability: myEvents.map((e) => ({
      eventId: e._id,
      title: e.title,
      capacity: e.capacity,
      registered: e.registeredCount,
      available: e.capacity - e.registeredCount,
    })),
  };
};

/**
 * Estadísticas generales del administrador. Todos los números salen
 * de conteos reales en MongoDB (nunca se inventan datos).
 */
const getAdminStatistics = async () => {
  const [totalUsers, totalOrganizers, totalEvents, totalRegistrations, activeEvents, finishedEvents] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'organizer' }),
      Event.countDocuments(),
      Registration.countDocuments({ status: 'confirmed' }),
      Event.countDocuments({ status: 'active' }),
      Event.countDocuments({ status: 'finished' }),
    ]);

  return {
    totalUsers,
    totalOrganizers,
    totalEvents,
    totalRegistrations,
    activeEvents,
    finishedEvents,
  };
};

module.exports = { getUserDashboard, getOrganizerDashboard, getAdminStatistics };
