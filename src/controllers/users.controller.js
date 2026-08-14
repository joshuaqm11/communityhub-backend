const User = require('../models/User');
const Registration = require('../models/Registration');
const Favorite = require('../models/Favorite');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { paginate, buildPaginationMeta } = require('../utils/paginate');

/**
 * @desc    Listar usuarios (con búsqueda y filtro por rol)
 * @route   GET /api/users
 * @access  Admin
 */
const listUsers = catchAsync(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.search) {
    filter.$or = [
      { firstName: { $regex: req.query.search, $options: 'i' } },
      { lastName: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort('-createdAt').skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: { users, pagination: buildPaginationMeta(total, page, limit) },
  });
});

/**
 * @desc    Obtener un usuario por id
 * @route   GET /api/users/:id
 * @access  Admin
 */
const getUser = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'El usuario no existe');
  res.status(200).json({ success: true, data: { user } });
});

/**
 * @desc    Actualizar un usuario. Un admin puede editar a cualquiera
 *          (incluido el rol); un usuario normal solo puede editar su
 *          propio perfil y nunca su propio rol.
 * @route   PUT /api/users/:id
 * @access  Privado (admin o el propio usuario)
 */
const updateUser = catchAsync(async (req, res) => {
  const isSelf = req.user._id.toString() === req.params.id;
  if (req.user.role !== 'admin' && !isSelf) {
    throw new ApiError(403, 'No tiene permisos para modificar este usuario');
  }

  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'El usuario no existe');

  const { firstName, lastName, profilePicture, role } = req.body;
  if (firstName !== undefined) user.firstName = firstName;
  if (lastName !== undefined) user.lastName = lastName;
  if (profilePicture !== undefined) user.profilePicture = profilePicture;

  if (role !== undefined) {
    if (req.user.role !== 'admin') {
      throw new ApiError(403, 'Solo un administrador puede cambiar el rol de un usuario');
    }
    user.role = role;
  }

  await user.save();
  res.status(200).json({ success: true, data: { user } });
});

/**
 * @desc    Eliminar un usuario
 * @route   DELETE /api/users/:id
 * @access  Admin
 */
const deleteUser = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'El usuario no existe');

  await user.deleteOne();
  res.status(200).json({ success: true, message: 'Usuario eliminado correctamente' });
});

/**
 * @desc    Mis inscripciones
 * @route   GET /api/users/me/registrations
 * @access  Privado
 */
const getMyRegistrations = catchAsync(async (req, res) => {
  const registrations = await Registration.find({ user: req.user._id, status: 'confirmed' })
    .populate('event')
    .sort('-createdAt');
  res.status(200).json({ success: true, data: { registrations } });
});

/**
 * @desc    Mis favoritos
 * @route   GET /api/users/me/favorites
 * @access  Privado
 */
const getMyFavorites = catchAsync(async (req, res) => {
  const favorites = await Favorite.find({ user: req.user._id }).populate('event').sort('-createdAt');
  res.status(200).json({ success: true, data: { favorites } });
});

module.exports = {
  listUsers,
  getUser,
  updateUser,
  deleteUser,
  getMyRegistrations,
  getMyFavorites,
};
