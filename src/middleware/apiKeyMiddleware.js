import { supabase } from '../config/supabase.js';
import { hashApiKey } from '../services/apiKeyService.js';

export const apiKeyMiddleware = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
      return res.status(401).json({
        error: 'Clé API manquante. Utilisez le header x-api-key',
      });
    }

    const hashedKey = hashApiKey(apiKey);

    const { data: allKeys, error: allError } = await supabase
      .from('api_keys')
      .select('id, user_id, name, key, is_active')
      .eq('is_active', true);

    if (allError) {
      return res.status(500).json({
        error: 'Erreur lors de la récupération des clés API',
      });
    }

    const apiKeyData = allKeys?.find(k => k.key === hashedKey);

    if (!apiKeyData) {
      return res.status(401).json({
        error: 'Clé API invalide ou inactive',
      });
    }

    const { data: user, error: userError } = await supabase
      .from('users')
      .select(`
        id,
        name,
        email,
        role_id:roles (
          id,
          name,
          can_post_login,
          can_get_my_user,
          can_get_users,
          can_post_products,
          can_get_products,
          can_upload_product_image,
          can_get_bestsellers
        )
      `)
      .eq('id', apiKeyData.user_id)
      .single();

    if (userError || !user) {
      return res.status(401).json({
        error: 'Utilisateur associé à la clé API introuvable',
      });
    }

    supabase
      .from('api_keys')
      .update({ last_used_at: new Date().toISOString() })
      .eq('id', apiKeyData.id)
      .then(() => {})
      .catch(() => {});

    req.user = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role_id,
      authMethod: 'api_key',
      apiKeyName: apiKeyData.name,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      error: 'Erreur lors de la validation de la clé API',
    });
  }
};