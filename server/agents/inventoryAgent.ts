/**
 * INVENTORY AGENT
 * 
 * Purpose: Checks product availability and pickup options
 * Input: Product ID + location (optional)
 * Output: Stock status, available pickup time, store location
 * 
 * This agent is modular and can be replaced with real inventory
 * management system integration (SAP, Oracle, custom ERP).
 */

import type { InventoryResponse } from "@shared/schema";

// Mock store locations with inventory
const STORE_LOCATIONS = [
  { name: "Phoenix Marketcity, Mumbai", city: "Mumbai" },
  { name: "Select Citywalk, Delhi", city: "Delhi" },
  { name: "Orion Mall, Bangalore", city: "Bangalore" },
  { name: "Forum Mall, Chennai", city: "Chennai" },
  { name: "Elante Mall, Chandigarh", city: "Chandigarh" },
];

// Simulated inventory data
const INVENTORY_STATUS: Record<string, { inStock: boolean; quantity: number }> = {
  prod_001: { inStock: true, quantity: 5 },
  prod_002: { inStock: true, quantity: 3 },
  prod_003: { inStock: true, quantity: 8 },
  prod_004: { inStock: true, quantity: 12 },
  prod_005: { inStock: true, quantity: 2 },
  prod_006: { inStock: false, quantity: 0 },
  prod_007: { inStock: true, quantity: 15 },
  prod_008: { inStock: true, quantity: 7 },
  prod_009: { inStock: true, quantity: 4 },
  prod_010: { inStock: true, quantity: 2 },
  prod_011: { inStock: true, quantity: 6 },
  prod_012: { inStock: true, quantity: 20 },
  prod_013: { inStock: true, quantity: 1 },
  prod_014: { inStock: true, quantity: 3 },
  prod_015: { inStock: true, quantity: 9 },
  prod_def_001: { inStock: true, quantity: 25 },
  prod_def_002: { inStock: true, quantity: 18 },
  prod_def_003: { inStock: true, quantity: 10 },
};

/**
 * Generates a realistic pickup time slot
 */
function generatePickupTime(): string {
  const hours = Math.floor(Math.random() * 3) + 1; // 1-3 hours
  return `Ready in ${hours} hour${hours > 1 ? "s" : ""}`;
}

/**
 * Selects a random store location for pickup
 */
function getStoreLocation(preferredCity?: string): string {
  if (preferredCity) {
    const matchingStore = STORE_LOCATIONS.find(
      (store) => store.city.toLowerCase() === preferredCity.toLowerCase()
    );
    if (matchingStore) return matchingStore.name;
  }
  
  // Random store if no preference or match
  const randomIndex = Math.floor(Math.random() * STORE_LOCATIONS.length);
  return STORE_LOCATIONS[randomIndex].name;
}

/**
 * Main inventory check function
 * Returns stock status and pickup information
 */
export function checkInventory(
  productId: string,
  location?: string
): InventoryResponse {
  // Get inventory status, default to in-stock if not found
  const status = INVENTORY_STATUS[productId] || { inStock: true, quantity: 5 };
  
  const storeLocation = getStoreLocation(location);
  
  if (status.inStock) {
    const pickupTime = generatePickupTime();
    return {
      productId,
      inStock: true,
      pickupTime,
      location: storeLocation,
      message: `Great news! This item is available at ${storeLocation}. ${pickupTime} for in-store pickup. Would you like me to reserve it for you?`,
    };
  } else {
    return {
      productId,
      inStock: false,
      location: storeLocation,
      message: `I apologize, but this item is currently out of stock at ${storeLocation}. Would you like me to check availability at other locations or notify you when it's back in stock?`,
    };
  }
}

/**
 * Reserves a product for in-store pickup
 */
export function reserveForPickup(
  productId: string,
  location?: string
): { success: boolean; reservationId: string; message: string } {
  const inventory = INVENTORY_STATUS[productId];
  
  if (!inventory || !inventory.inStock) {
    return {
      success: false,
      reservationId: "",
      message: "Sorry, this item is no longer available for reservation.",
    };
  }
  
  // Generate reservation ID
  const reservationId = `RES${Date.now().toString(36).toUpperCase()}`;
  const storeLocation = getStoreLocation(location);
  const pickupTime = generatePickupTime();
  
  return {
    success: true,
    reservationId,
    message: `Excellent! I've reserved this item for you at ${storeLocation}. Reservation ID: ${reservationId}. It will be ${pickupTime.toLowerCase()}. Would you like to proceed with payment?`,
  };
}

export const InventoryAgent = {
  checkInventory,
  reserveForPickup,
};
