import { Router } from 'express';
import {
  getAdminMe,
  loginAdmin,
  logoutAdmin,
} from '../controllers/adminAuthController';
import {
  getAdminDashboard,
  getAdminOrderById,
  getAdminOrders,
  updateAdminOrderStatus,
} from '../controllers/adminOrderController';
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProducts,
  toggleAdminProductAvailability,
  updateAdminProduct,
} from '../controllers/adminProductController';
import { getCategories } from '../controllers/categoryController';
import { getProductById, getProducts } from '../controllers/productController';
import {
  createOrder,
  getOrderById,
  getOrders,
  verifyCustomerOrderAccess,
} from '../controllers/orderController';
import { requireAdminAuth } from '../middlewares/adminAuth';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'KantinKu API berjalan normal.',
  });
});

// Categories
router.get('/categories', getCategories);

// Products
router.get('/products', getProducts);
router.get('/products/:id', getProductById);

// Orders (Customer Ordering System - token-protected)
router.post('/orders', createOrder);
router.post('/orders/verify-access', verifyCustomerOrderAccess);
router.get('/orders', getOrders);
router.get('/orders/:id', getOrderById);

// Admin Authentication
router.post('/admin/login', loginAdmin);
router.get('/admin/me', requireAdminAuth, getAdminMe);
router.post('/admin/logout', requireAdminAuth, logoutAdmin);

// Admin Dashboard & Order Management (Protected)
router.get('/admin/dashboard', requireAdminAuth, getAdminDashboard);
router.get('/admin/orders', requireAdminAuth, getAdminOrders);
router.get('/admin/orders/:id', requireAdminAuth, getAdminOrderById);
router.patch('/admin/orders/:id/status', requireAdminAuth, updateAdminOrderStatus);

// Admin Product Management (Protected)
router.get('/admin/products', requireAdminAuth, getAdminProducts);
router.post('/admin/products', requireAdminAuth, createAdminProduct);
router.put('/admin/products/:id', requireAdminAuth, updateAdminProduct);
router.delete('/admin/products/:id', requireAdminAuth, deleteAdminProduct);
router.patch(
  '/admin/products/:id/availability',
  requireAdminAuth,
  toggleAdminProductAvailability
);

export default router;
