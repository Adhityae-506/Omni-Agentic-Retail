import { z } from "zod";

// ============================================
// JOURNEY STAGES - Customer progression through sales funnel
// ============================================
export const JourneyStage = {
  BROWSING: "browsing",
  RECOMMENDATION: "recommendation",
  INVENTORY: "inventory",
  PAYMENT: "payment",
  CONFIRMED: "confirmed",
} as const;

export type JourneyStageType = typeof JourneyStage[keyof typeof JourneyStage];

export const journeyStageSchema = z.enum([
  "browsing",
  "recommendation",
  "inventory",
  "payment",
  "confirmed",
]);

// ============================================
// PRODUCT - Mock product data structure
// ============================================
export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  originalPrice: z.number().optional(),
  image: z.string().optional(),
  category: z.string(),
  reason: z.string(), // Why this product is recommended
  inStock: z.boolean().default(true),
  pickupTime: z.string().optional(),
});

export type Product = z.infer<typeof productSchema>;

// ============================================
// MESSAGE - Chat message structure
// ============================================
export const messageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  timestamp: z.string(),
  products: z.array(productSchema).optional(), // Inline product cards
  isTyping: z.boolean().optional(),
});

export type Message = z.infer<typeof messageSchema>;

// ============================================
// SESSION CONTEXT - Conversation state maintained by orchestrator
// ============================================
export const sessionContextSchema = z.object({
  sessionId: z.string(),
  journeyStage: journeyStageSchema,
  userIntent: z.string().optional(),
  selectedProduct: productSchema.optional(),
  channel: z.enum(["online", "in-store"]).default("online"),
  messages: z.array(messageSchema),
  paymentMethod: z.string().optional(),
  orderConfirmed: z.boolean().default(false),
  discountApplied: z.number().optional(),
  // Explicit state flags for deterministic transitions
  recommendationsShown: z.boolean().default(false),
  inventoryChecked: z.boolean().default(false),
  reservationConfirmed: z.boolean().default(false),
});

export type SessionContext = z.infer<typeof sessionContextSchema>;

// ============================================
// API REQUEST/RESPONSE SCHEMAS
// ============================================
export const chatRequestSchema = z.object({
  sessionId: z.string(),
  message: z.string(),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const chatResponseSchema = z.object({
  sessionId: z.string(),
  response: messageSchema,
  journeyStage: journeyStageSchema,
  context: sessionContextSchema.optional(),
});

export type ChatResponse = z.infer<typeof chatResponseSchema>;

// ============================================
// AGENT RESPONSE TYPES - Worker agent outputs
// ============================================
export const recommendationResponseSchema = z.object({
  products: z.array(productSchema),
  message: z.string(),
});

export type RecommendationResponse = z.infer<typeof recommendationResponseSchema>;

export const inventoryResponseSchema = z.object({
  productId: z.string(),
  inStock: z.boolean(),
  pickupTime: z.string().optional(),
  location: z.string().optional(),
  message: z.string(),
});

export type InventoryResponse = z.infer<typeof inventoryResponseSchema>;

export const paymentResponseSchema = z.object({
  success: z.boolean(),
  orderId: z.string().optional(),
  discountApplied: z.number().optional(),
  finalAmount: z.number(),
  message: z.string(),
});

export type PaymentResponse = z.infer<typeof paymentResponseSchema>;
