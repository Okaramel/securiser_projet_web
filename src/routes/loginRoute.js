import express from 'express';
import { supabase } from '../config/supabase.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const router = express.Router();

const loginAttempts = new Map();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Email et mot de passe requis' 
      });
    }

    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();


    if (userError || !user) {
      return res.status(401).json({ 
        error: 'Email ou mot de passe incorrect' 
      });
    }

    const now = Date.now();
    const userKey = user.id;
    const lastAttempt = loginAttempts.get(userKey);

    if (lastAttempt && (now - lastAttempt) < 5000) {
      const remainingTime = Math.ceil((5000 - (now - lastAttempt)) / 1000);
      return res.status(429).json({ 
        error: `Trop de tentatives. Réessayez dans ${remainingTime} secondes` 
      });
    }

    loginAttempts.set(userKey, now);

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: 'Email ou mot de passe incorrect' 
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET non défini dans .env');
    }

    const token = jwt.sign(
      { 
        userId: user.id,
        email: user.email,
        name: user.name,
        iat: Math.floor(Date.now() / 1000)
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const { password: _, password_changed_at, last_login_attempt, ...userWithoutPassword } = user;

    res.status(200).json({
      message: 'Connexion réussie',
      token,
      user: userWithoutPassword
    });

  } catch (error) {
    res.status(500).json({ 
      error: 'Erreur serveur lors de la connexion',
      details: error.message,
    });
  }
});

export { router as loginRoute };