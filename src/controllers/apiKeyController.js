import { supabase } from '../config/supabase.js';
import { generateApiKey, hashApiKey } from '../services/apiKeyService.js';

export const createApiKey = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({
        error: 'Le nom de la clé API est requis',
      });
    }

    const { data: existing } = await supabase
      .from('api_keys')
      .select('id')
      .eq('user_id', req.user.userId)
      .eq('name', name.trim())
      .maybeSingle();

    if (existing) {
      return res.status(400).json({
        error: 'Vous avez déjà une clé API avec ce nom',
      });
    }

    const apiKey = generateApiKey();
    const hashedKey = hashApiKey(apiKey);

    const { data, error } = await supabase
      .from('api_keys')
      .insert([
        {
          user_id: req.user.userId,
          name: name.trim(),
          key: hashedKey,
        },
      ])
      .select('id, name, created_at, is_active')
      .single();

    if (error) {
      console.error('Erreur Supabase:', error);
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({
      message: 'Clé API créée avec succès',
      apiKey: {
        ...data,
        key: apiKey,
      },
      warning: 'Sauvegardez cette clé maintenant. Elle ne sera plus jamais affichée.',
    });
  } catch (error) {
    console.error('Erreur lors de la création de la clé API:', error);
    res.status(500).json({
      error: 'Erreur serveur',
    });
  }
};

export const getApiKeys = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('api_keys')
      .select('id, name, is_active, last_used_at, created_at')
      .eq('user_id', req.user.userId)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(200).json({
      message: 'Vos clés API',
      apiKeys: data,
      count: data.length,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des clés API:', error);
    res.status(500).json({
      error: 'Erreur serveur',
    });
  }
};

export const deleteApiKey = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: apiKey, error: fetchError } = await supabase
      .from('api_keys')
      .select('id')
      .eq('id', id)
      .eq('user_id', req.user.userId)
      .maybeSingle();

    if (fetchError || !apiKey) {
      return res.status(404).json({
        error: 'Clé API introuvable ou non autorisée',
      });
    }

    const { error } = await supabase
      .from('api_keys')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.userId);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(200).json({
      message: 'Clé API supprimée avec succès',
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de la clé API:', error);
    res.status(500).json({
      error: 'Erreur serveur',
    });
  }
};