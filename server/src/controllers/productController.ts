import type { NextFunction, Request, Response } from 'express';
import { Op } from 'sequelize';
import { Category, Product } from '../models';
import { AppError } from '../middlewares/errorHandler';

export function formatProductResponse(product: Product) {
  return {
    id: product.id,
    categoryId: product.categoryId,
    categoryName: product.category?.name ?? '',
    name: product.name,
    description: product.description,
    price: product.price,
    imageUrl: product.imageUrl,
    isPopular: product.isPopular,
    isAvailable: product.isAvailable,
  };
}

export async function getProducts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { category, search, popular } = req.query;

    const where: Record<string, unknown> = {
      isAvailable: true,
    };

    if (typeof popular === 'string' && popular === 'true') {
      where.isPopular = true;
    }

    if (typeof category === 'string' && category.trim() !== '') {
      const parsedId = Number(category);
      if (!Number.isNaN(parsedId) && Number.isInteger(parsedId)) {
        where.categoryId = parsedId;
      } else {
        const foundCategory = await Category.findOne({
          where: { slug: category.trim() },
        });
        if (!foundCategory) {
          res.json({ success: true, data: [] });
          return;
        }
        where.categoryId = foundCategory.id;
      }
    }

    if (typeof search === 'string' && search.trim() !== '') {
      const keyword = `%${search.trim()}%`;
      Object.assign(where, {
        [Op.or]: [
          { name: { [Op.like]: keyword } },
          { description: { [Op.like]: keyword } },
        ],
      });
    }

    const products = await Product.findAll({
      where,
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
      order: [
        ['isPopular', 'DESC'],
        ['id', 'ASC'],
      ],
    });

    res.json({
      success: true,
      data: products.map(formatProductResponse),
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'ID produk tidak valid.');
    }

    const product = await Product.findByPk(id, {
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
    });

    if (!product) {
      throw new AppError(404, 'Produk tidak ditemukan.');
    }

    res.json({
      success: true,
      data: formatProductResponse(product),
    });
  } catch (error) {
    next(error);
  }
}
