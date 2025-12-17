/**
 * RECOMMENDATION AGENT
 * 
 * Purpose: Suggests products based on user intent
 * Input: User intent (e.g., "festive shoes", "casual shirts")
 * Output: 3 mock products with name, price, and reason for recommendation
 * 
 * This agent is modular and can be replaced with a real recommendation engine
 * that integrates with product catalogs and ML models.
 */

import type { Product, RecommendationResponse } from "@shared/schema";

// Mock product catalog organized by category keywords
const PRODUCT_CATALOG: Record<string, Product[]> = {
  festive: [
    {
      id: "prod_001",
      name: "Louis Philippe Ethnic Embroidered Loafers",
      price: 4999,
      originalPrice: 6999,
      category: "Festive Footwear",
      reason: "Perfect for festive occasions with traditional embroidery and premium leather",
      inStock: true,
    },
    {
      id: "prod_002",
      name: "Van Heusen Gold Accent Oxfords",
      price: 5499,
      originalPrice: 7499,
      category: "Festive Footwear",
      reason: "Elegant gold detailing ideal for wedding celebrations",
      inStock: true,
    },
    {
      id: "prod_003",
      name: "Allen Solly Velvet Slip-Ons",
      price: 3999,
      originalPrice: 4999,
      category: "Festive Footwear",
      reason: "Luxurious velvet finish that complements ethnic wear beautifully",
      inStock: true,
    },
  ],
  shoes: [
    {
      id: "prod_004",
      name: "Peter England Classic Derby",
      price: 3499,
      originalPrice: 4499,
      category: "Formal Shoes",
      reason: "Timeless derby design for everyday professional wear",
      inStock: true,
    },
    {
      id: "prod_005",
      name: "Louis Philippe Tan Brogues",
      price: 5999,
      originalPrice: 7999,
      category: "Formal Shoes",
      reason: "Versatile tan brogues that pair with formals and smart casuals",
      inStock: true,
    },
    {
      id: "prod_006",
      name: "Van Heusen Monk Straps",
      price: 4799,
      originalPrice: 5999,
      category: "Formal Shoes",
      reason: "Statement monk strap design for the modern professional",
      inStock: false,
    },
  ],
  casual: [
    {
      id: "prod_007",
      name: "Allen Solly Slim Fit Polo",
      price: 1299,
      originalPrice: 1699,
      category: "Casual Wear",
      reason: "Breathable cotton polo perfect for weekend outings",
      inStock: true,
    },
    {
      id: "prod_008",
      name: "Peter England Printed Shirt",
      price: 1499,
      originalPrice: 1999,
      category: "Casual Wear",
      reason: "Trendy prints for a relaxed yet stylish look",
      inStock: true,
    },
    {
      id: "prod_009",
      name: "Van Heusen Linen Shirt",
      price: 1899,
      originalPrice: 2499,
      category: "Casual Wear",
      reason: "Premium linen that keeps you cool and sophisticated",
      inStock: true,
    },
  ],
  formal: [
    {
      id: "prod_010",
      name: "Louis Philippe Signature Suit",
      price: 24999,
      originalPrice: 34999,
      category: "Formal Wear",
      reason: "Impeccably tailored two-piece suit for important occasions",
      inStock: true,
    },
    {
      id: "prod_011",
      name: "Van Heusen Premium Blazer",
      price: 8999,
      originalPrice: 11999,
      category: "Formal Wear",
      reason: "Versatile blazer that elevates any outfit instantly",
      inStock: true,
    },
    {
      id: "prod_012",
      name: "Peter England Dress Shirt",
      price: 1999,
      originalPrice: 2499,
      category: "Formal Wear",
      reason: "Crisp cotton shirt with wrinkle-resistant finish",
      inStock: true,
    },
  ],
  wedding: [
    {
      id: "prod_013",
      name: "Louis Philippe Sherwani Collection",
      price: 29999,
      originalPrice: 39999,
      category: "Wedding Wear",
      reason: "Regal sherwani with intricate zari work for the groom",
      inStock: true,
    },
    {
      id: "prod_014",
      name: "Van Heusen Bandhgala Suit",
      price: 15999,
      originalPrice: 19999,
      category: "Wedding Wear",
      reason: "Modern bandhgala that blends tradition with contemporary style",
      inStock: true,
    },
    {
      id: "prod_015",
      name: "Allen Solly Indo-Western Kurta",
      price: 4999,
      originalPrice: 6499,
      category: "Wedding Wear",
      reason: "Fusion wear perfect for wedding functions and sangeet",
      inStock: true,
    },
  ],
};

// Default products when no specific match is found
const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "prod_def_001",
    name: "Louis Philippe Premium Collection Shirt",
    price: 2499,
    originalPrice: 3299,
    category: "Apparel",
    reason: "Our bestselling premium shirt with excellent customer reviews",
    inStock: true,
  },
  {
    id: "prod_def_002",
    name: "Van Heusen Comfort Fit Trousers",
    price: 2199,
    originalPrice: 2799,
    category: "Apparel",
    reason: "Comfortable yet stylish trousers for any occasion",
    inStock: true,
  },
  {
    id: "prod_def_003",
    name: "Allen Solly Smart Casual Jacket",
    price: 4999,
    originalPrice: 6499,
    category: "Apparel",
    reason: "Versatile jacket that transitions from office to evening",
    inStock: true,
  },
];

/**
 * Extracts keywords from user intent to match product categories
 */
function extractKeywords(intent: string): string[] {
  const normalizedIntent = intent.toLowerCase();
  const keywords = Object.keys(PRODUCT_CATALOG);
  return keywords.filter((keyword) => normalizedIntent.includes(keyword));
}

/**
 * Main recommendation function
 * Analyzes user intent and returns matching products
 */
export function getRecommendations(userIntent: string): RecommendationResponse {
  const keywords = extractKeywords(userIntent);
  
  let products: Product[] = [];
  
  // Collect products from matching categories
  for (const keyword of keywords) {
    const categoryProducts = PRODUCT_CATALOG[keyword] || [];
    products = [...products, ...categoryProducts];
  }
  
  // If no specific matches, use default products
  if (products.length === 0) {
    products = DEFAULT_PRODUCTS;
  }
  
  // Return top 3 unique products
  const uniqueProducts = products.slice(0, 3);
  
  // Generate personalized message based on intent
  let message = "";
  if (keywords.length > 0) {
    message = `Based on your interest in ${keywords.join(" and ")}, here are my top recommendations for you:`;
  } else {
    message = "Here are some popular items from our collection that you might like:";
  }
  
  return {
    products: uniqueProducts,
    message,
  };
}

export const RecommendationAgent = {
  getRecommendations,
};
