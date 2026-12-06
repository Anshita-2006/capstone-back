import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

export const getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.includeInactive === 'true' && req.user?.role === 'admin';
  const matchStage = includeInactive ? {} : { isActive: true };

  const categories = await Category.aggregate([
    { $match: matchStage },
    {
      $lookup: {
        from: 'products',
        let: { catId: '$_id' },
        pipeline: [
          { $match: { $expr: { $and: [{ $eq: ['$category', '$$catId'] }, { $eq: ['$isActive', true] }] } } },
          { $count: 'count' },
        ],
        as: 'productStats',
      },
    },
    {
      $addFields: {
        productCount: { $ifNull: [{ $arrayElemAt: ['$productStats.count', 0] }, 0] },
      },
    },
    { $project: { productStats: 0 } },
    { $sort: { name: 1 } },
  ]);

  res.status(200).json({ success: true, categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, icon, accentColor, isActive } = req.body;
  const existing = await Category.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') });
  if (existing) {
    throw new AppError('A category with this name already exists.', 409);
  }

  const category = await Category.create({
    name,
    description,
    icon,
    accentColor,
    isActive: isActive !== undefined ? isActive : true,
  });

  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  const { name, description, icon, accentColor, isActive } = req.body;
  if (name !== undefined) category.name = name;
  if (description !== undefined) category.description = description;
  if (icon !== undefined) category.icon = icon;
  if (accentColor !== undefined) category.accentColor = accentColor;
  if (isActive !== undefined) category.isActive = isActive;

  await category.save();
  res.status(200).json({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  const attachedProducts = await Product.countDocuments({ category: category._id });
  if (attachedProducts > 0) {
    throw new AppError(
      `Cannot delete category with ${attachedProducts} linked product(s). Reassign or remove them first.`,
      400
    );
  }

  await category.deleteOne();
  res.status(200).json({ success: true, message: 'Category deleted.' });
});
