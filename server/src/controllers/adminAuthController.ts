import type { NextFunction, Request, Response } from 'express';
import { Admin } from '../models';
import type { AdminRequest } from '../middlewares/adminAuth';
import { AppError } from '../middlewares/errorHandler';
import { signAdminToken, verifyPassword } from '../utils/auth';

export async function loginAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password } = req.body as {
      email?: unknown;
      password?: unknown;
    };

    const validationErrors: Record<string, string> = {};
    if (typeof email !== 'string' || !email.trim()) {
      validationErrors.email = 'Email wajib diisi.';
    }
    if (typeof password !== 'string' || !password) {
      validationErrors.password = 'Password wajib diisi.';
    }

    if (Object.keys(validationErrors).length > 0) {
      throw new AppError(400, 'Email dan password wajib diisi.', validationErrors);
    }

    const normalizedEmail = (email as string).trim().toLowerCase();
    const admin = await Admin.findOne({
      where: { email: normalizedEmail },
    });

    if (!admin || !verifyPassword(password as string, admin.passwordHash)) {
      throw new AppError(401, 'Email atau password salah.');
    }

    const token = signAdminToken({
      adminId: admin.id,
      email: admin.email,
    });

    res.json({
      success: true,
      message: 'Login berhasil.',
      data: {
        token,
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export function getAdminMe(req: AdminRequest, res: Response): void {
  res.json({
    success: true,
    data: req.admin,
  });
}

export function logoutAdmin(_req: AdminRequest, res: Response): void {
  // Token bersifat stateless (JWT HS256); klien menghapus token dari penyimpanan sesi.
  res.json({
    success: true,
    message: 'Logout berhasil.',
  });
}
