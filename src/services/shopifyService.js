import axios from 'axios';

const SHOPIFY_STORE_URL = process.env.SHOPIFY_URL;
const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_KEY;

const SIMULATION_MODE = !SHOPIFY_STORE_URL || !SHOPIFY_ACCESS_TOKEN || SHOPIFY_STORE_URL === '';

const shopifyAPI = SIMULATION_MODE ? null : axios.create({
  baseURL: `https://${SHOPIFY_STORE_URL}/admin/api/2024-01`,
  headers: {
    'X-Shopify-Access-Token': SHOPIFY_ACCESS_TOKEN,
    'Content-Type': 'application/json',
  },
});

export const createShopifyProduct = async (name, price, imageUrl = null) => {
  try {
    if (SIMULATION_MODE) {
      const fakeShopifyId = Math.floor(Math.random() * 9000000000000) + 1000000000000;
      return {
        success: true,
        productId: fakeShopifyId.toString(),
        product: {
          id: fakeShopifyId,
          title: name,
          variants: [{ price: price.toString() }],
          images: imageUrl ? [{ src: imageUrl }] : [],
        },
      };
    }
    
    const productData = {
      product: {
        title: name,
        variants: [
          {
            price: price.toString(),
            inventory_management: null,
          },
        ],
      },
    };

    if (imageUrl) {
      productData.product.images = [
        {
          src: imageUrl,
        },
      ];
    }

    const response = await shopifyAPI.post('/products.json', productData);

    return {
      success: true,
      productId: response.data.product.id.toString(),
      product: response.data.product,
    };
  } catch (error) {
    console.error('Erreur Shopify API:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data?.errors || error.message,
    };
  }
};