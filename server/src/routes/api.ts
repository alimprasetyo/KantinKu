import { Router } from 'express';
import { getCategories } from '../controllers/categoryController';
import { getProductById, getProducts } from '../controllers/productController';
import {
  createOrder,
  getOrderById,
  getOrders,
} from '../controllers/orderController';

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

// Orders (Customer Ordering System)
router.post('/orders', createOrder);
router.get('/orders', getOrders);
router.get('/orders/:id', getOrderById);

export default router;
