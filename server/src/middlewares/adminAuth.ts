import type { NextFunction, Request, Response } from 'express';
import { Admin } from '../models';
import { verifyAdminToken } from '../utils/auth';
import { AppError } from './errorHandler';

export interface AuthenticatedAdmin {
  id: number;
  name: string;
  email: string;
}

export interface AdminRequest extends Request {
  admin?: AuthenticatedAdmin;
}

export async function requireAdminAuth(
  req: AdminRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(
        401,
        'Akses ditolak. Token autentikasi admin tidak ditemukan.'
      );
    }

    const token = authHeader.slice(7).trim();
    const payload = verifyAdminToken(token);
    if (!payload) {
      throw new AppError(
        401,
        'Sesi admin tidak valid atau telah berakhir. Silakan login kembali.'
      );
    }

    const admin = await Admin.findByPk(payload.adminId, {
      attributes: ['id', 'name', 'email'],
    });

    if (!admin) {
      throw new AppError(401, 'Akun admin tidak ditemukan.');
    }

    req.admin = {
      id: admin.id,
      name: admin.name,
      email: admin.email,
    };

    next();
  } catch (error) {
    next(error);
  }
}
