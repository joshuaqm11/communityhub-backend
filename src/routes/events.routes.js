const express = require('express');
const {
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
} = require('../controllers/events.controller');
const protect = require('../middleware/auth.middleware');
const authorize = require('../middleware/role.middleware');

const router = express.Router();

router.get('/', listEvents);
router.get('/:id', getEvent);
router.post('/', protect, authorize('organizer', 'admin'), createEvent);
router.put('/:id', protect, authorize('organizer', 'admin'), updateEvent);
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteEvent);

router.get('/:id/participants', protect, authorize('organizer', 'admin'), getEventParticipants);

router.post('/:id/register', protect, registerToEvent);
router.delete('/:id/register', protect, cancelEventRegistration);

router.post('/:id/favorite', protect, addFavorite);
router.delete('/:id/favorite', protect, removeFavorite);

module.exports = router;
