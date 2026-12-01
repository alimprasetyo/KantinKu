import type { NextFunction, Request, Response } from 'express';
import { Category } from '../models';

export async function getCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const categories = await Category.findAll({
      order: [['id', 'ASC']],
    });

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
}
