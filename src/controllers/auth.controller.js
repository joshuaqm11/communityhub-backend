const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Registrar un nuevo usuario
 * @route   POST /api/auth/register
 * @access  Público
 */
const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, profilePicture } = req.body;

    if (!firstName || !lastName || !email || !password) {
      throw new ApiError(400, 'Nombre, apellido, correo y contraseña son obligatorios');
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new ApiError(409, 'El correo electrónico ya está registrado');
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      password, // se hashea automáticamente en el pre('save') del modelo
      profilePicture: profilePicture || null,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      data: { user, token },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Iniciar sesión
 * @route   POST /api/auth/login
 * @access  Público
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ApiError(400, 'Correo electrónico y contraseña son obligatorios');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, 'Credenciales inválidas');
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      data: { user, token },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener el usuario autenticado actual
 * @route   GET /api/auth/me
 * @access  Privado
 */
const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: { user: req.user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cerrar sesión
 * @route   POST /api/auth/logout
 * @access  Privado
 *
 * JWT es un esquema stateless: el "logout" real ocurre en el cliente
 * al descartar el token. Este endpoint queda como punto de extensión
 * si en el futuro se agrega una blacklist de tokens.
 */
const logout = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Sesión cerrada correctamente',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, logout };
