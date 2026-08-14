const express = require('express');
const {
  listUsers,
  getUser,
  updateUser,
  deleteUser,
  getMyRegistrations,
  getMyFavorites,
} = require('../controllers/users.controller');
const protect = require('../middleware/auth.middleware');
const authorize = require('../middleware/role.middleware');

const router = express.Router();

// Las rutas "/me/*" van antes de "/:id" para que Express no interprete
// "me" como si fuera un ObjectId de usuario.
router.get('/me/registrations', protect, getMyRegistrations);
router.get('/me/favorites', protect, getMyFavorites);

router.get('/', protect, authorize('admin'), listUsers);
router.get('/:id', protect, authorize('admin'), getUser);
router.put('/:id', protect, updateUser); // admin o el propio usuario; se valida en el controlador
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
