import { supabase } from '../config/supabase.js';
import { createShopifyProduct } from '../services/shopifyService.js';

export const createProduct = async (req, res) => {
  try {
    const { name, price, image_url } = req.body;

    if (!name || !price) {
      return res.status(400).json({
        error: 'Le nom et le prix du produit sont requis',
      });
    }

    if (isNaN(price) || price <= 0) {
      return res.status(400).json({
        error: 'Le prix doit être un nombre positif',
      });
    }

    if (image_url && !req.user.role.can_upload_product_image) {
      return res.status(403).json({
        error: 'Accès refusé - vous devez avoir un compte PREMIUM pour ajouter des images',
        upgradeMessage: 'Passez au compte PREMIUM pour débloquer cette fonctionnalité',
        yourRole: req.user.role.name
      });
    }

    const shopifyResult = await createShopifyProduct(name, parseFloat(price), image_url);

    if (!shopifyResult.success) {
      return res.status(500).json({
        error: 'Erreur lors de la création du produit sur Shopify',
        details: shopifyResult.error,
      });
    }

    const { data, error } = await supabase
      .from('products')
      .insert([
        {
          user_id: req.user.userId,
          shopify_id: shopifyResult.productId,
          name,
          price: parseFloat(price),
          image_url: image_url || null,
        },
      ])
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({
      message: 'Produit créé avec succès',
      product: data[0],
      shopify: {
        id: shopifyResult.productId,
        url: `https://${process.env.SHOPIFY_STORE_URL}/admin/products/${shopifyResult.productId}`,
      },
    });
  } catch (error) {
    console.error('Erreur lors de la création du produit:', error);
    res.status(500).json({
      error: 'Erreur serveur lors de la création du produit',
    });
  }
};

export const getMyProducts = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', req.user.userId)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(200).json({
      message: 'Vos produits',
      products: data,
      count: data.length,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des produits:', error);
    res.status(500).json({
      error: 'Erreur serveur',
    });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        user:users (
          id,
          name,
          email
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(200).json({
      message: 'Liste de tous les produits',
      products: data,
      count: data.length,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des produits:', error);
    res.status(500).json({
      error: 'Erreur serveur',
    });
  }
};

export const getMyBestsellers = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', req.user.userId)
      .order('sales_count', { ascending: false })
      .limit(parseInt(limit));

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    const totalSales = data.reduce((sum, p) => sum + (p.sales_count || 0), 0);
    const totalRevenue = data.reduce((sum, p) => sum + (p.price * (p.sales_count || 0)), 0);

    res.status(200).json({
      message: 'Vos best-sellers',
      stats: {
        totalProducts: data.length,
        totalSales: totalSales,
        totalRevenue: totalRevenue.toFixed(2),
      },
      bestsellers: data,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des best-sellers:', error);
    res.status(500).json({
      error: 'Erreur serveur',
    });
  }
};