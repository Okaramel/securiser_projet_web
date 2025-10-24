import express from 'express';
import { handleShopifySales } from '../controllers/webhookController.js';
import { verifyShopifyWebhook } from '../middleware/shopifyWebhookMiddleware.js';

const router = express.Router();

router.post(
  '/api/webhooks/shopify-sales',
  verifyShopifyWebhook,
  handleShopifySales
);

export default router;