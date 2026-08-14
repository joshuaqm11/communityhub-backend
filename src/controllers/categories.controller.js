const Category = require('../models/Category');
const Event = require('../models/Event');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');

/**
 * @desc    Listar categorías
 * @route   GET /api/categories
 * @access  Público
 */
const listCategories = catchAsync(async (req, res) => {
  const categories = await Category.find().sort('name');
  res.status(200).json({ success: true, data: { categories } });
});

/**
 * @desc    Obtener una categoría
 * @route   GET /api/categories/:id
 * @access  Público
 */
const getCategory = catchAsync(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'La categoría no existe');
  res.status(200).json({ success: true, data: { category } });
});

/**
 * @desc    Crear categoría
 * @route   POST /api/categories
 * @access  Admin
 */
const createCategory = catchAsync(async (req, res) => {
  const { name, description } = req.body;
  if (!name) throw new ApiError(400, 'El nombre de la categoría es obligatorio');

  const exists = await Category.findOne({ name: name.trim() });
  if (exists) throw new ApiError(409, 'Ya existe una categoría con ese nombre');

  const category = await Category.create({ name: name.trim(), description });
  res.status(201).json({ success: true, data: { category } });
});

/**
 * @desc    Actualizar categoría
 * @route   PUT /api/categories/:id
 * @access  Admin
 */
const updateCategory = catchAsync(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'La categoría no existe');

  const { name, description } = req.body;
  if (name && name.trim() !== category.name) {
    const exists = await Category.findOne({ name: name.trim() });
    if (exists) throw new ApiError(409, 'Ya existe una categoría con ese nombre');
    category.name = name.trim();
  }
  if (description !== undefined) category.description = description;

  await category.save();
  res.status(200).json({ success: true, data: { category } });
});

/**
 * @desc    Eliminar categoría (bloqueado si hay actividades usándola)
 * @route   DELETE /api/categories/:id
 * @access  Admin
 */
const deleteCategory = catchAsync(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'La categoría no existe');

  const inUse = await Event.exists({ category: category._id });
  if (inUse) {
    throw new ApiError(409, 'No se puede eliminar: existen actividades usando esta categoría');
  }

  await category.deleteOne();
  res.status(200).json({ success: true, message: 'Categoría eliminada correctamente' });
});

module.exports = { listCategories, getCategory, createCategory, updateCategory, deleteCategory };
