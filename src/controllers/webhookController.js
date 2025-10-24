import { supabase } from '../config/supabase.js';

export const handleShopifySales = async (req, res) => {
  try {
    const order = JSON.parse(req.rawBody);

    if (!order.line_items || order.line_items.length === 0) {
      return res.status(200).json({ received: true, message: 'No items' });
    }

    const updates = [];

    for (const item of order.line_items) {
      const shopifyProductId = item.product_id.toString();
      const quantity = item.quantity;

      const { data: product, error: fetchError } = await supabase
        .from('products')
        .select('id, name, sales_count')
        .eq('shopify_id', shopifyProductId)
        .single();

      if (fetchError || !product) {
        console.log(`Produit ${shopifyProductId} non trouvé dans notre BDD`);
        continue;
      }

      const newSalesCount = (product.sales_count || 0) + quantity;

      const { error: updateError } = await supabase
        .from('products')
        .update({ sales_count: newSalesCount })
        .eq('id', product.id);

      if (updateError) {
        console.error(`Erreur mise à jour produit ${product.name}:`, updateError);
      } else {
        console.log(`${product.name}: ${product.sales_count || 0} → ${newSalesCount}`);
        updates.push({
          product: product.name,
          oldCount: product.sales_count || 0,
          newCount: newSalesCount,
          quantity: quantity,
        });
      }
    }


    res.status(200).json({
      received: true,
      order_id: order.id,
      order_name: order.name,
      updates: updates,
    });

  } catch (error) {
    console.error('Erreur traitement webhook:', error);
    res.status(200).json({
      received: true,
      error: error.message,
    });
  }
};