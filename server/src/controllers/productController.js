import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    featured,
    sort = 'newest',
    page = 1,
    limit = 12,
    includeInactive,
  } = req.query;

  const filter = {};
  if (includeInactive !== 'true') {
    filter.isActive = true;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { sku: regex },
      { tags: regex },
    ];
  }

  if (category && category !== 'all') {
    if (mongoose.Types.ObjectId.isValid(category)) {
      filter.category = category;
    } else {
      const catDoc = await Category.findOne({ slug: category.toLowerCase() });
      if (catDoc) {
        filter.category = catDoc._id;
      } else {
        return res.status(200).json({
          success: true,
          products: [],
          pagination: { page: 1, limit: Number(limit), total: 0, totalPages: 0 },
          facets: { brands: [], maxPrice: 0 },
        });
      }
    }
  }

  if (brand && brand !== 'all') {
    filter.brand = new RegExp(`^${brand.trim()}$`, 'i');
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
  }

  if (minRating !== undefined && minRating !== '') {
    filter.rating = { $gte: Number(minRating) };
  }

  if (inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  if (featured === 'true') {
    filter.featured = true;
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1, numReviews: -1 },
    bestseller: { soldCount: -1, rating: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total, facetStats] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug accentColor')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
    Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          brands: { $addToSet: '$brand' },
          maxPrice: { $max: '$price' },
        },
      },
    ]),
  ]);

  const brands = (facetStats[0]?.brands || []).sort();
  const catalogMaxPrice = facetStats[0]?.maxPrice || 10000;

  res.status(200).json({
    success: true,
    products,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
    facets: {
      brands,
      maxPrice: catalogMaxPrice,
    },
  });
});

export const getProductByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: idOrSlug.toLowerCase() };

  const product = await Product.findOne(query).populate('category', 'name slug accentColor');
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const reviews = await Review.find({ product: product._id })
    .populate('user', 'name')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, product, reviews });
});

export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    sku,
    description,
    highlights,
    price,
    compareAtPrice,
    category,
    brand,
    stock,
    lowStockThreshold,
    images,
    tags,
    featured,
    isActive,
  } = req.body;

  const catExists = await Category.findById(category);
  if (!catExists) {
    throw new AppError('Selected category does not exist.', 400);
  }

  const product = await Product.create({
    name,
    sku,
    description,
    highlights: Array.isArray(highlights) ? highlights : [],
    price,
    compareAtPrice: compareAtPrice || 0,
    category,
    brand,
    stock,
    lowStockThreshold: lowStockThreshold ?? 5,
    images: Array.isArray(images) && images.length > 0 ? images : ['/products/default.svg'],
    tags: Array.isArray(tags) ? tags : [],
    featured: Boolean(featured),
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  await product.populate('category', 'name slug accentColor');
  res.status(201).json({ success: true, product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  if (req.body.category) {
    const catExists = await Category.findById(req.body.category);
    if (!catExists) {
      throw new AppError('Selected category does not exist.', 400);
    }
  }

  const updatableFields = [
    'name',
    'sku',
    'description',
    'highlights',
    'price',
    'compareAtPrice',
    'category',
    'brand',
    'stock',
    'lowStockThreshold',
    'images',
    'tags',
    'featured',
    'isActive',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  });

  await product.save();
  await product.populate('category', 'name slug accentColor');
  res.status(200).json({ success: true, product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  await Review.deleteMany({ product: product._id });
  await product.deleteOne();
  res.status(200).json({ success: true, message: 'Product deleted successfully.' });
});
