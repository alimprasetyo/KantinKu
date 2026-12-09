import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { Op } from 'sequelize';
import { Order, OrderItem, Product, sequelize } from '../models';
import { AppError } from '../middlewares/errorHandler';

interface CheckoutItemInput {
  productId: number;
  quantity: number;
}

function generateOrderCode(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `KTK-${datePart}-${randomPart}`;
}

function generateOrderAccessToken(): string {
  return crypto.randomBytes(24).toString('hex');
}

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function formatOrderResponse(
  order: Order,
  includeAccessToken = false
) {
  return {
    id: order.id,
    orderCode: order.orderCode,
    ...(includeAccessToken ? { accessToken: order.accessToken } : {}),
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    notes: order.notes ?? undefined,
    paymentMethod: order.paymentMethod,
    totalPrice: order.totalPrice,
    status: order.status,
    createdAt: order.createdAt,
    items: (order.items ?? []).map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.productNameSnapshot,
      unitPrice: item.unitPriceSnapshot,
      quantity: item.quantity,
      subtotal: item.subtotal,
      imageUrl: item.product?.imageUrl,
    })),
  };
}

export async function createOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { customerName, customerPhone, notes, items } = req.body as {
      customerName?: unknown;
      customerPhone?: unknown;
      notes?: unknown;
      items?: unknown;
    };

    const validationErrors: Record<string, string> = {};

    if (typeof customerName !== 'string' || customerName.trim().length < 2) {
      validationErrors.customerName = 'Nama lengkap minimal 2 karakter.';
    }

    const phoneStr = typeof customerPhone === 'string' ? customerPhone.trim() : '';
    const phoneDigits = phoneStr.replace(/\D/g, '');
    if (phoneDigits.length < 9 || phoneDigits.length > 15) {
      validationErrors.customerPhone =
        'Nomor HP / WhatsApp harus terdiri dari 9–15 digit angka.';
    }

    if (!Array.isArray(items) || items.length === 0) {
      validationErrors.items = 'Keranjang pesanan tidak boleh kosong.';
    }

    if (Object.keys(validationErrors).length > 0) {
      throw new AppError(400, 'Data checkout tidak valid.', validationErrors);
    }

    const quantityByProduct = new Map<number, number>();
    for (const rawItem of items as CheckoutItemInput[]) {
      const productId = Number(rawItem?.productId);
      const quantity = Number(rawItem?.quantity);

      if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        throw new AppError(
          400,
          'Setiap item harus memiliki productId dan quantity bilangan bulat positif.'
        );
      }

      quantityByProduct.set(
        productId,
        (quantityByProduct.get(productId) ?? 0) + quantity
      );
    }

    const productIds = Array.from(quantityByProduct.keys());

    const createdOrder = await sequelize.transaction(async (transaction) => {
      const products = await Product.findAll({
        where: { id: { [Op.in]: productIds } },
        transaction,
      });

      const productMap = new Map(products.map((p) => [p.id, p]));

      let calculatedTotal = 0;
      const orderItemsPayload: Array<{
        productId: number;
        productNameSnapshot: string;
        unitPriceSnapshot: number;
        quantity: number;
        subtotal: number;
      }> = [];

      for (const [productId, quantity] of quantityByProduct.entries()) {
        const product = productMap.get(productId);
        if (!product) {
          throw new AppError(
            404,
            `Produk dengan ID ${productId} tidak ditemukan.`
          );
        }
        if (!product.isAvailable) {
          throw new AppError(
            400,
            `Produk "${product.name}" sedang tidak tersedia.`
          );
        }

        const unitPrice = product.price;
        const subtotal = unitPrice * quantity;
        calculatedTotal += subtotal;

        orderItemsPayload.push({
          productId: product.id,
          productNameSnapshot: product.name,
          unitPriceSnapshot: unitPrice,
          quantity,
          subtotal,
        });
      }

      const order = await Order.create(
        {
          orderCode: generateOrderCode(),
          accessToken: generateOrderAccessToken(),
          customerName: (customerName as string).trim(),
          customerPhone: phoneStr,
          notes: typeof notes === 'string' && notes.trim() ? notes.trim() : null,
          paymentMethod: 'CASH_ON_PICKUP',
          totalPrice: calculatedTotal,
          status: 'pending',
        },
        { transaction }
      );

      await OrderItem.bulkCreate(
        orderItemsPayload.map((item) => ({
          ...item,
          orderId: order.id,
        })),
        { transaction }
      );

      return Order.findByPk(order.id, {
        include: [
          {
            model: OrderItem,
            as: 'items',
            include: [{ model: Product, as: 'product', attributes: ['imageUrl'] }],
          },
        ],
        transaction,
      });
    });

    res.status(201).json({
      success: true,
      message: 'Pesanan berhasil dibuat.',
      data: createdOrder ? formatOrderResponse(createdOrder, true) : null,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Mengambil pesanan milik customer hanya berdasarkan daftar accessToken yang valid.
 * Tidak pernah mengembalikan seluruh data pesanan.
 */
export async function getOrders(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { tokens } = req.query;

    if (typeof tokens !== 'string' || tokens.trim() === '') {
      throw new AppError(
        403,
        'Akses ditolak. Token akses pesanan diperlukan untuk melihat riwayat pesanan.'
      );
    }

    const tokenList = tokens
      .split(',')
      .map((t) => t.trim())
      .filter((t) => /^[a-f0-9]{48}$/i.test(t));

    if (tokenList.length === 0) {
      res.json({ success: true, data: [] });
      return;
    }

    const orders = await Order.findAll({
      where: {
        accessToken: { [Op.in]: tokenList },
      },
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Product, as: 'product', attributes: ['imageUrl'] }],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: orders.map((o) => formatOrderResponse(o, true)),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Mengambil detail satu pesanan customer dengan verifikasi accessToken.
 */
export async function getOrderById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'ID pesanan tidak valid.');
    }

    const tokenFromQuery =
      typeof req.query.token === 'string' ? req.query.token.trim() : '';
    const tokenFromHeader =
      typeof req.headers['x-order-token'] === 'string'
        ? req.headers['x-order-token'].trim()
        : '';
    const token = tokenFromQuery || tokenFromHeader;

    if (!token) {
      throw new AppError(
        403,
        'Akses ditolak. Token akses pesanan tidak ditemukan.'
      );
    }

    const order = await Order.findByPk(id, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Product, as: 'product', attributes: ['imageUrl'] }],
        },
      ],
    });

    if (!order) {
      throw new AppError(404, 'Pesanan tidak ditemukan.');
    }

    if (!timingSafeMatch(order.accessToken, token)) {
      throw new AppError(
        403,
        'Akses ditolak. Anda tidak memiliki izin melihat pesanan ini.'
      );
    }

    res.json({
      success: true,
      data: formatOrderResponse(order, true),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Verifikasi kepemilikan pesanan dari perangkat lain menggunakan kecocokan persis
 * kode pesanan DAN nomor HP pelanggan.
 */
export async function verifyCustomerOrderAccess(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { orderCode, customerPhone } = req.body as {
      orderCode?: unknown;
      customerPhone?: unknown;
    };

    const code =
      typeof orderCode === 'string' ? orderCode.trim().toUpperCase() : '';
    const phone =
      typeof customerPhone === 'string' ? customerPhone.trim() : '';

    if (!code || !phone) {
      throw new AppError(
        400,
        'Kode pesanan lengkap dan nomor HP wajib diisi untuk melacak pesanan.'
      );
    }

    const order = await Order.findOne({
      where: {
        orderCode: code,
        customerPhone: phone,
      },
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Product, as: 'product', attributes: ['imageUrl'] }],
        },
      ],
    });

    if (!order) {
      throw new AppError(
        404,
        'Pesanan tidak ditemukan. Pastikan kode pesanan dan nomor HP sesuai.'
      );
    }

    res.json({
      success: true,
      data: formatOrderResponse(order, true),
    });
  } catch (error) {
    next(error);
  }
}
