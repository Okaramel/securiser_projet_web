import crypto from 'crypto';

export const verifyShopifyWebhook = (req, res, next) => {
  try {
    const hmacHeader = req.headers['x-shopify-hmac-sha256'];
    
    if (!hmacHeader) {
      return res.status(401).json({ error: 'Signature HMAC manquante' });
    }

    const rawBody = req.rawBody;
    
    if (!rawBody) {
      return res.status(400).json({ error: 'Body manquant' });
    }

    const hash = crypto
      .createHmac('sha256', process.env.SHOPIFY_WEBHOOK_SECRET)
      .update(rawBody, 'utf8')
      .digest('base64');

    if (hash !== hmacHeader) {
      return res.status(401).json({ error: 'Signature invalide' });
    }
    next();
  } catch (error) {
    console.error('Erreur vérification HMAC:', error);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};