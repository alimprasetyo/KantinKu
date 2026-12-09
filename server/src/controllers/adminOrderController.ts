import type { NextFunction, Response } from 'express';
import { Op } from 'sequelize';
import type { AdminRequest } from '../middlewares/adminAuth';
import { AppError } from '../middlewares/errorHandler';
import { Order, OrderItem, Product } from '../models';
import type { OrderStatus } from '../models/Order';
import { formatOrderResponse } from './orderController';

const VALID_STATUSES: OrderStatus[] = [
  'pending',
  'processing',
  'ready',
  'completed',
  'cancelled',
];

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['processing', 'cancelled'],
  processing: ['ready', 'cancelled'],
  ready: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Menunggu',
  processing: 'Diproses',
  ready: 'Siap Diambil',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

export async function getAdminDashboard(
  _req: AdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [
      todayTotal,
      pendingCount,
      processingCount,
      readyCount,
      completedCount,
      cancelledCount,
      recentOrders,
    ] = await Promise.all([
      Order.count({
        where: {
          createdAt: { [Op.between]: [startOfToday, endOfToday] },
        },
      }),
      Order.count({ where: { status: 'pending' } }),
      Order.count({ where: { status: 'processing' } }),
      Order.count({ where: { status: 'ready' } }),
      Order.count({ where: { status: 'completed' } }),
      Order.count({ where: { status: 'cancelled' } }),
      Order.findAll({
        include: [
          {
            model: OrderItem,
            as: 'items',
            include: [{ model: Product, as: 'product', attributes: ['imageUrl'] }],
          },
        ],
        order: [['createdAt', 'DESC']],
        limit: 5,
      }),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          todayTotal,
          pendingCount,
          processingCount,
          readyCount,
          completedCount,
          cancelledCount,
        },
        recentOrders: recentOrders.map((o) => formatOrderResponse(o, false)),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminOrders(
  req: AdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { search, status, date } = req.query;
    const where: Record<string, unknown> = {};

    if (
      typeof status === 'string' &&
      status.trim() !== '' &&
      status !== 'all'
    ) {
      if (!VALID_STATUSES.includes(status as OrderStatus)) {
        throw new AppError(400, 'Filter status tidak valid.');
      }
      where.status = status;
    }

    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      const start = new Date(`${date.trim()}T00:00:00.000`);
      const end = new Date(`${date.trim()}T23:59:59.999`);
      if (!Number.isNaN(start.getTime())) {
        where.createdAt = { [Op.between]: [start, end] };
      }
    }

    if (typeof search === 'string' && search.trim() !== '') {
      const keyword = `%${search.trim()}%`;
      Object.assign(where, {
        [Op.or]: [
          { orderCode: { [Op.like]: keyword } },
          { customerName: { [Op.like]: keyword } },
          { customerPhone: { [Op.like]: keyword } },
        ],
      });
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
      data: orders.map((o) => formatOrderResponse(o, false)),
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminOrderById(
  req: AdminRequest,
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
      data: formatOrderResponse(order, false),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminOrderStatus(
  req: AdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, 'ID pesanan tidak valid.');
    }

    const { status } = req.body as { status?: unknown };
    if (
      typeof status !== 'string' ||
      !VALID_STATUSES.includes(status as OrderStatus)
    ) {
      throw new AppError(400, 'Status pesanan tidak valid.');
    }

    const nextStatus = status as OrderStatus;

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

    const currentStatus = order.status as OrderStatus;
    const allowedNext = ALLOWED_TRANSITIONS[currentStatus];
    if (!allowedNext.includes(nextStatus)) {
      throw new AppError(
        400,
        `Status "${STATUS_LABELS[currentStatus]}" tidak dapat diubah menjadi "${STATUS_LABELS[nextStatus]}".`
      );
    }

    order.status = nextStatus;
    await order.save();

    res.json({
      success: true,
      message: `Status pesanan berhasil diperbarui menjadi ${STATUS_LABELS[nextStatus]}.`,
      data: formatOrderResponse(order, false),
    });
  } catch (error) {
    next(error);
  }
}
