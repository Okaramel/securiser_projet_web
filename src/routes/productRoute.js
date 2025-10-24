import express from 'express';
import {
  createProduct,
  getMyProducts,
  getAllProducts,
  getMyBestsellers,
} from '../controllers/productController.js';
import { combinedAuthMiddleware } from '../middleware/combinedAuthMiddleware.js';
import { requirePermission } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post(
  '/products',
  combinedAuthMiddleware,
  requirePermission('can_post_products'),
  createProduct
);

router.get(
  '/my-products',
  combinedAuthMiddleware,
  requirePermission('can_get_products'),
  getMyProducts
);

router.get(
  '/products',
  combinedAuthMiddleware,
  requirePermission('can_get_products'),
  getAllProducts
);

router.get(
  '/my-bestsellers',
  combinedAuthMiddleware,
  requirePermission('can_get_bestsellers'),
  getMyBestsellers
);

export default router;