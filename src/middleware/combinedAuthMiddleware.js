import { authMiddleware } from './authMiddleware.js';
import { apiKeyMiddleware } from './apiKeyMiddleware.js';

export const combinedAuthMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const apiKey = req.headers['x-api-key'];

  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authMiddleware(req, res, next);
  }

  if (apiKey) {
    return apiKeyMiddleware(req, res, next);
  }

  return res.status(401).json({
    error: 'Authentification requise. Utilisez soit Authorization: Bearer <token> soit x-api-key: <key>',
  });
};