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

function formatOrderResponse(order: Order) {
  return {
    id: order.id,
    orderCode: order.orderCode,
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

    // Validasi input checkout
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

    // Gabungkan item dengan productId yang sama dan validasi kuantitas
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

    // Eksekusi dalam database transaction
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

        // Hitung subtotal dan total murni di backend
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
      data: createdOrder ? formatOrderResponse(createdOrder) : null,
    });
  } catch (error) {
    next(error);
  }
}

export async function getOrders(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { ids, phone, code } = req.query;
    const where: Record<string, unknown> = {};

    if (typeof ids === 'string' && ids.trim() !== '') {
      const parsedIds = ids
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0);

      if (parsedIds.length === 0) {
        res.json({ success: true, data: [] });
        return;
      }
      where.id = { [Op.in]: parsedIds };
    }

    if (typeof phone === 'string' && phone.trim() !== '') {
      where.customerPhone = { [Op.like]: `%${phone.trim()}%` };
    }

    if (typeof code === 'string' && code.trim() !== '') {
      where.orderCode = { [Op.like]: `%${code.trim()}%` };
    }

    const orders = await Order.findAll({
      where,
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
      data: orders.map(formatOrderResponse),
    });
  } catch (error) {
    next(error);
  }
}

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

    res.json({
      success: true,
      data: formatOrderResponse(order),
    });
  } catch (error) {
    next(error);
  }
}
