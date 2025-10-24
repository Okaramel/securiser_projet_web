import { supabase } from '../config/supabase.js';

export const getUsers = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(200).json({
      message: 'Liste des utilisateurs',
      users: data,
      count: data.length
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    res.status(500).json({ 
      error: 'Erreur serveur' 
    });
  }
};

export const getMyUser = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select(`
        id, 
        name, 
        email, 
        created_at,
        role_id:roles (
          name,
          can_post_login,
          can_get_my_user,
          can_get_users
        )
      `)
      .eq('id', req.user.userId)
      .single();

    if (error) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    res.status(200).json({
      message: 'Vos informations',
      user: data
    });

  } catch (error) {
    console.error('Erreur lors de la récupération de l\'utilisateur:', error);
    res.status(500).json({ 
      error: 'Erreur serveur' 
    });
  }
};