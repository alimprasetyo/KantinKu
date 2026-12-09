import type { NextFunction, Response } from 'express';
import { Op } from 'sequelize';
import type { AdminRequest } from '../middlewares/adminAuth';
import { AppError } from '../middlewares/errorHandler';
import { Category, OrderItem, Product } from '../models';
import { formatProductResponse } from './productController';

interface ProductInputPayload {
  name?: unknown;
  description?: unknown;
  price?: unknown;
  categoryId?: unknown;
  imageUrl?: unknown;
  isAvailable?: unknown;
  isPopular?: unknown;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

async function validateProductPayload(body: ProductInputPayload) {
  const errors: Record<string, string> = {};

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name || name.length < 2) {
    errors.name = 'Nama produk wajib diisi (minimal 2 karakter).';
  }

  const description =
    typeof body.description === 'string' ? body.description.trim() : '';

  const price = Number(body.price);
  if (!Number.isFinite(price) || price <= 0 || !Number.isInteger(price)) {
    errors.price = 'Harga produk harus berupa bilangan bulat positif (> 0).';
  }

  const categoryId = Number(body.categoryId);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    errors.categoryId = 'Kategori produk wajib dipilih.';
  } else {
    const categoryExists = await Category.findByPk(categoryId);
    if (!categoryExists) {
      errors.categoryId = 'Kategori yang dipilih tidak ditemukan.';
    }
  }

  const imageUrl =
    typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
  if (imageUrl && !isValidHttpUrl(imageUrl)) {
    errors.imageUrl =
      'URL gambar harus berupa alamat http:// atau https:// yang valid.';
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(400, 'Data produk tidak valid.', errors);
  }

  return {
    name,
    description,
    price,
    categoryId,
    imageUrl,
    isAvailable:
      typeof body.isAvailable === 'boolean' ? body.isAvailable : true,
    isPopular: typeof body.isPopular === 'boolean' ? body.isPopular : false,
  };
}

export async function getAdminProducts(
  req: AdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { search, category, availability } = req.query;
    const where: Record<string, unknown> = {};

    if (typeof category === 'string' && category !== 'all' && category.trim() !== '') {
      const catId = Number(category);
      if (Number.isInteger(catId) && catId > 0) {
        where.categoryId = catId;
      }
    }

    if (availability === 'available') {
      where.isAvailable = true;
    } else if (availability === 'unavailable') {
      where.isAvailable = false;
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
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      ],
      order: [['id', 'DESC']],
    });

    res.json({
      success: true,
      data: products.map(formatProductResponse),
    });
  } catch (error) {
    next(error);
  }
}

export async function createAdminProduct(
  req: AdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = await validateProductPayload(
      req.body as ProductInputPayload
    );

    const created = await Product.create(payload);
    const productWithCategory = await Product.findByPk(created.id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Produk berhasil ditambahkan.',
      data: productWithCategory ? formatProductResponse(productWithCategory) : null,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminProduct(
  req: AdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'ID produk tidak valid.');
    }

    const product = await Product.findByPk(id);
    if (!product) {
      throw new AppError(404, 'Produk tidak ditemukan.');
    }

    const payload = await validateProductPayload(
      req.body as ProductInputPayload
    );

    await product.update(payload);

    const updated = await Product.findByPk(product.id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      ],
    });

    res.json({
      success: true,
      message: 'Produk berhasil diperbarui.',
      data: updated ? formatProductResponse(updated) : null,
    });
  } catch (error) {
    next(error);
  }
}

export async function toggleAdminProductAvailability(
  req: AdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'ID produk tidak valid.');
    }

    const { isAvailable } = req.body as { isAvailable?: unknown };
    if (typeof isAvailable !== 'boolean') {
      throw new AppError(
        400,
        'Field isAvailable wajib berupa nilai boolean (true/false).'
      );
    }

    const product = await Product.findByPk(id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      ],
    });

    if (!product) {
      throw new AppError(404, 'Produk tidak ditemukan.');
    }

    product.isAvailable = isAvailable;
    await product.save();

    res.json({
      success: true,
      message: isAvailable
        ? 'Produk diaktifkan dan tersedia untuk dipesan.'
        : 'Produk dinonaktifkan dari katalog customer.',
      data: formatProductResponse(product),
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAdminProduct(
  req: AdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'ID produk tidak valid.');
    }

    const product = await Product.findByPk(id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      ],
    });

    if (!product) {
      throw new AppError(404, 'Produk tidak ditemukan.');
    }

    const orderItemCount = await OrderItem.count({
      where: { productId: id },
    });

    if (orderItemCount > 0) {
      product.isAvailable = false;
      await product.save();

      res.json({
        success: true,
        softDeleted: true,
        message:
          'Produk sudah tercatat pada riwayat pesanan, sehingga dinonaktifkan agar riwayat pesanan tetap aman.',
        data: formatProductResponse(product),
      });
      return;
    }

    await product.destroy();

    res.json({
      success: true,
      softDeleted: false,
      message: 'Produk berhasil dihapus permanen.',
      data: null,
    });
  } catch (error) {
    next(error);
  }
}
