import jwt from 'jsonwebtoken';
import { supabase } from '../config/supabase.js';

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token manquant' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const { data: user, error } = await supabase
      .from('users')
      .select(`
        id,
        name,
        email,
        password_changed_at,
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
      .eq('id', decoded.userId)
      .single();

    if (error || !user) {
      return res.status(401).json({ error: 'Utilisateur introuvable' });
    }

    const passwordChangedAt = new Date(user.password_changed_at).getTime() / 1000;
    const tokenIssuedAt = decoded.iat;

    if (passwordChangedAt > tokenIssuedAt) {
      return res.status(401).json({ 
        error: 'Token expiré - mot de passe modifié' 
      });
    }

    req.user = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role_id
    };
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expiré' });
    }
    return res.status(401).json({ error: 'Token invalide' });
  }
};

export const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ 
        error: 'Accès refusé - rôle non défini' 
      });
    }

    const hasPermission = req.user.role[permission];

    if (!hasPermission) {
      return res.status(403).json({ 
        error: `Accès refusé - permission '${permission}' requise`,
        yourRole: req.user.role.name,
        requiredPermission: permission
      });
    }

    next();
  };
};