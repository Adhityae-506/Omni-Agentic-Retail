/**
 * PAYMENT AGENT
 * 
 * Purpose: Processes payments and applies loyalty discounts
 * Input: Product details + payment method
 * Output: Payment confirmation, discount applied, order details
 * 
 * This agent is modular and can be integrated with real payment
 * gateways (Razorpay, Stripe, PayU) and loyalty systems.
 */

import type { Product, PaymentResponse } from "@shared/schema";

// Loyalty tier discounts
const LOYALTY_TIERS = {
  bronze: { discount: 5, minPurchase: 0 },
  silver: { discount: 10, minPurchase: 5000 },
  gold: { discount: 15, minPurchase: 15000 },
  platinum: { discount: 20, minPurchase: 30000 },
};

// Supported payment methods
const PAYMENT_METHODS = [
  "credit_card",
  "debit_card",
  "upi",
  "net_banking",
  "wallet",
  "cod",
];

/**
 * Determines loyalty tier based on purchase amount
 * In real implementation, this would check customer's purchase history
 */
function determineLoyaltyTier(amount: number): keyof typeof LOYALTY_TIERS {
  // Simulate customer having different tiers based on cart value
  if (amount >= 20000) return "platinum";
  if (amount >= 10000) return "gold";
  if (amount >= 5000) return "silver";
  return "bronze";
}

/**
 * Calculates discount based on loyalty tier
 */
function calculateDiscount(amount: number, tier: keyof typeof LOYALTY_TIERS): number {
  const tierInfo = LOYALTY_TIERS[tier];
  return Math.round((amount * tierInfo.discount) / 100);
}

/**
 * Generates a unique order ID
 */
function generateOrderId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${timestamp}-${random}`;
}

/**
 * Main payment processing function
 * Applies loyalty discount and confirms order
 */
export function processPayment(
  product: Product,
  paymentMethod: string = "credit_card"
): PaymentResponse {
  // Validate payment method
  const normalizedMethod = paymentMethod.toLowerCase().replace(/\s+/g, "_");
  const isValidMethod = PAYMENT_METHODS.includes(normalizedMethod);
  
  if (!isValidMethod) {
    return {
      success: false,
      finalAmount: product.price,
      message: `Sorry, ${paymentMethod} is not a supported payment method. Please choose from: Credit Card, Debit Card, UPI, Net Banking, Wallet, or Cash on Delivery.`,
    };
  }
  
  // Determine loyalty tier and calculate discount
  const loyaltyTier = determineLoyaltyTier(product.price);
  const discountAmount = calculateDiscount(product.price, loyaltyTier);
  const finalAmount = product.price - discountAmount;
  
  // Generate order ID
  const orderId = generateOrderId();
  
  // Simulate payment success (in real implementation, this would call payment gateway)
  const success = true;
  
  if (success) {
    let discountMessage = "";
    if (discountAmount > 0) {
      discountMessage = ` As a valued ${loyaltyTier.charAt(0).toUpperCase() + loyaltyTier.slice(1)} member, you've received a ${LOYALTY_TIERS[loyaltyTier].discount}% loyalty discount of ₹${discountAmount.toLocaleString()}.`;
    }
    
    return {
      success: true,
      orderId,
      discountApplied: discountAmount,
      finalAmount,
      message: `Payment successful! Your order has been confirmed.${discountMessage} Order ID: ${orderId}. Final amount: ₹${finalAmount.toLocaleString()}. Thank you for shopping with ABFRL! You'll receive a confirmation email shortly.`,
    };
  } else {
    return {
      success: false,
      finalAmount: product.price,
      message: "Payment processing failed. Please try again or use a different payment method.",
    };
  }
}

/**
 * Gets available payment methods
 */
export function getPaymentMethods(): string[] {
  return [
    "Credit Card",
    "Debit Card",
    "UPI",
    "Net Banking",
    "Wallet",
    "Cash on Delivery",
  ];
}

export const PaymentAgent = {
  processPayment,
  getPaymentMethods,
};
