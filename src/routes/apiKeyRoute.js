import express from 'express';
import {
  createApiKey,
  getApiKeys,
  deleteApiKey,
} from '../controllers/apiKeyController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/api-keys', authMiddleware, createApiKey);

router.get('/api-keys', authMiddleware, getApiKeys);

router.delete('/api-keys/:id', authMiddleware, deleteApiKey);

export default router;