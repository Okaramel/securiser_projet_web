import express from 'express';
import { supabase } from '../config/supabase.js';
import bcrypt from 'bcrypt';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        error: 'Ancien et nouveau mot de passe requis' 
      });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('password')
      .eq('id', req.user.userId)
      .single();

    if (error || !user) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    const isValid = await bcrypt.compare(currentPassword, user.password);

    if (!isValid) {
      return res.status(401).json({ error: 'Mot de passe actuel incorrect' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const { error: updateError } = await supabase
      .from('users')
      .update({ 
        password: hashedPassword,
        password_changed_at: new Date().toISOString()
      })
      .eq('id', req.user.userId);

    if (updateError) {
      return res.status(400).json({ error: updateError.message });
    }

    res.status(200).json({
      message: 'Mot de passe modifié avec succès. Veuillez vous reconnecter.'
    });

  } catch (error) {
    console.error('Erreur lors du changement de mot de passe:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

export { router as changePasswordRoute };