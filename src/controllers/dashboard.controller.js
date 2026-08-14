const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');
const { getUserDashboard, getOrganizerDashboard, getAdminStatistics } = require('../services/stats.service');

/**
 * @desc    Dashboard según el rol del usuario autenticado (sección
 *          "11. Dashboard" del enunciado: contenido distinto para
 *          user/organizer/admin, con datos reales de MongoDB).
 * @route   GET /api/dashboard
 * @access  Privado
 */
const getDashboard = catchAsync(async (req, res) => {
  let data;

  switch (req.user.role) {
    case 'admin':
      data = await getAdminStatistics();
      break;
    case 'organizer':
      data = await getOrganizerDashboard(req.user._id);
      break;
    case 'user':
      data = await getUserDashboard(req.user._id);
      break;
    default:
      throw new ApiError(403, 'Rol no reconocido');
  }

  res.status(200).json({ success: true, data: { role: req.user.role, ...data } });
});

module.exports = { getDashboard };
