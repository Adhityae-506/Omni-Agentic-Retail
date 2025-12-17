/**
 * SALES ORCHESTRATOR AGENT (Core Brain)
 * 
 * Purpose: Central conversational interface that coordinates all worker agents
 * Responsibilities:
 * - Receives all user messages
 * - Maintains conversation context (intent, selected product, channel)
 * - Decides which Worker Agent to call based on context
 * - Merges agent responses into human-like conversational replies
 * - Updates journey stage based on conversation progress
 * 
 * Architecture: State-machine router pattern inspired by LangGraph
 * Uses explicit state flags for deterministic transitions.
 */

import type { SessionContext, Message, Product, JourneyStageType } from "@shared/schema";
import { JourneyStage } from "@shared/schema";
import { RecommendationAgent } from "./recommendationAgent";
import { InventoryAgent } from "./inventoryAgent";
import { PaymentAgent } from "./paymentAgent";

// Intent detection patterns - broad to catch natural language
const INTENT_PATTERNS = {
  BROWSE: /looking for|show me|find|search|browse|want|need|interested in|can you find|help me find|i('d| would) like|get me|recommend|festive|formal|casual|shoes|shirt|wedding/i,
  SELECT: /select|choose|this one|i('ll| will) take|like this|want this|go with|pick|that one|sounds good|love it|like the/i,
  CONFIRM_YES: /^(yes|yeah|yep|sure|ok|okay|absolutely|definitely|please|go ahead|proceed|let's do it|confirm|alright|perfect|great)$/i,
  INVENTORY: /available|in stock|pickup|store|reserve|try on|check|when can i/i,
  PAYMENT: /pay|purchase|buy|checkout|complete|order|card|upi|credit|debit/i,
  GREETING: /^(hi|hello|hey|good morning|good afternoon|good evening|greetings)/i,
  THANKS: /thank|thanks|appreciate/i,
};

/**
 * Detects user intent using state-machine logic for reliable transitions
 * The key is: current stage + user input = deterministic next action
 */
function detectIntent(
  message: string,
  context: SessionContext
): "BROWSE" | "SELECT" | "INVENTORY" | "PAYMENT" | "GREETING" | "THANKS" | "UNKNOWN" {
  const trimmedMessage = message.trim();
  const lowerMessage = trimmedMessage.toLowerCase();
  
  // Greeting takes priority
  if (INTENT_PATTERNS.GREETING.test(trimmedMessage) && context.messages.length <= 1) {
    return "GREETING";
  }
  
  // Thanks detection
  if (INTENT_PATTERNS.THANKS.test(trimmedMessage) && context.orderConfirmed) {
    return "THANKS";
  }
  
  // STATE MACHINE: Deterministic transitions based on current stage and flags
  switch (context.journeyStage) {
    case JourneyStage.BROWSING:
      // Any product query moves to recommendations
      if (INTENT_PATTERNS.BROWSE.test(trimmedMessage)) return "BROWSE";
      // Even short queries about products
      if (trimmedMessage.length > 3) return "BROWSE";
      break;
      
    case JourneyStage.RECOMMENDATION:
      // After recommendations shown, look for selection
      if (context.recommendationsShown) {
        if (INTENT_PATTERNS.SELECT.test(trimmedMessage)) return "SELECT";
        if (INTENT_PATTERNS.CONFIRM_YES.test(trimmedMessage)) return "SELECT";
        // Any product name mention is selection
        if (lowerMessage.includes("louis") || lowerMessage.includes("van") || 
            lowerMessage.includes("allen") || lowerMessage.includes("peter") ||
            lowerMessage.includes("first") || lowerMessage.includes("second") ||
            lowerMessage.includes("third") || lowerMessage.includes("loafer") ||
            lowerMessage.includes("oxford") || lowerMessage.includes("velvet")) {
          return "SELECT";
        }
      }
      // New search
      if (INTENT_PATTERNS.BROWSE.test(trimmedMessage)) return "BROWSE";
      break;
      
    case JourneyStage.INVENTORY:
      // After inventory check, confirmation proceeds to payment
      if (context.inventoryChecked) {
        if (INTENT_PATTERNS.CONFIRM_YES.test(trimmedMessage)) return "PAYMENT";
        if (INTENT_PATTERNS.PAYMENT.test(trimmedMessage)) return "PAYMENT";
        if (/reserve|pickup|proceed|continue|next|buy|purchase/i.test(lowerMessage)) return "PAYMENT";
      }
      break;
      
    case JourneyStage.PAYMENT:
      if (INTENT_PATTERNS.PAYMENT.test(trimmedMessage)) return "PAYMENT";
      if (INTENT_PATTERNS.CONFIRM_YES.test(trimmedMessage)) return "PAYMENT";
      break;
      
    case JourneyStage.CONFIRMED:
      // Order complete, new search starts fresh
      if (INTENT_PATTERNS.BROWSE.test(trimmedMessage)) return "BROWSE";
      if (INTENT_PATTERNS.THANKS.test(trimmedMessage)) return "THANKS";
      break;
  }
  
  return "UNKNOWN";
}

/**
 * Extracts product selection from message
 */
function extractProductSelection(message: string, products: Product[]): Product | undefined {
  const lowerMessage = message.toLowerCase();
  
  // Check for product name mention
  for (const product of products) {
    if (lowerMessage.includes(product.name.toLowerCase())) {
      return product;
    }
    // Check for brand/key terms
    const nameParts = product.name.toLowerCase().split(" ");
    for (const part of nameParts) {
      if (part.length > 4 && lowerMessage.includes(part)) {
        return product;
      }
    }
  }
  
  // Ordinal selection
  if (/first|1st|one|option 1/i.test(lowerMessage) && products[0]) {
    return products[0];
  }
  if (/second|2nd|two|option 2/i.test(lowerMessage) && products[1]) {
    return products[1];
  }
  if (/third|3rd|three|option 3/i.test(lowerMessage) && products[2]) {
    return products[2];
  }
  
  // Default to first product for affirmative/selection responses
  if (/select|this|take|yes|yeah|ok|sounds good|love|like/i.test(lowerMessage) && products.length > 0) {
    return products[0];
  }
  
  // If products available and no specific selection, default to first
  if (products.length > 0) {
    return products[0];
  }
  
  return undefined;
}

/**
 * Main orchestration function
 * Processes user message and returns appropriate response with state updates
 */
export function processMessage(
  userMessage: string,
  context: SessionContext
): { response: Message; updatedContext: SessionContext } {
  const intent = detectIntent(userMessage, context);
  let responseContent = "";
  let products: Product[] | undefined;
  let newStage: JourneyStageType = context.journeyStage;
  let updatedContext: SessionContext = { 
    ...context,
    recommendationsShown: context.recommendationsShown || false,
    inventoryChecked: context.inventoryChecked || false,
    reservationConfirmed: context.reservationConfirmed || false,
  };
  
  // Route to appropriate agent based on intent
  switch (intent) {
    case "GREETING": {
      responseContent = "Hello! Welcome to ABFRL. I'm your AI-powered shopping assistant. How can I help you today? Are you looking for something specific like festive wear, formal attire, or casual clothing?";
      newStage = JourneyStage.BROWSING;
      break;
    }
    
    case "BROWSE": {
      // Call Recommendation Agent
      updatedContext.userIntent = userMessage;
      const recommendations = RecommendationAgent.getRecommendations(userMessage);
      responseContent = recommendations.message;
      products = recommendations.products;
      newStage = JourneyStage.RECOMMENDATION;
      // Set flag: recommendations have been shown
      updatedContext.recommendationsShown = true;
      break;
    }
    
    case "SELECT": {
      // Find products from last recommendation
      const lastProductMessage = [...context.messages]
        .reverse()
        .find((m) => m.products && m.products.length > 0);
      
      const availableProducts = lastProductMessage?.products || [];
      const selectedProduct = extractProductSelection(userMessage, availableProducts);
      
      if (selectedProduct) {
        updatedContext.selectedProduct = selectedProduct;
        
        // Call Inventory Agent
        const inventoryResult = InventoryAgent.checkInventory(selectedProduct.id);
        responseContent = `Excellent choice with the ${selectedProduct.name}! ${inventoryResult.message}`;
        newStage = JourneyStage.INVENTORY;
        // Set flag: inventory has been checked
        updatedContext.inventoryChecked = true;
      } else {
        responseContent = "I'd be happy to help you select a product. Could you please specify which item you'd like? You can say 'the first one', 'the second one', or click the Select button on any product.";
      }
      break;
    }
    
    case "INVENTORY": {
      if (context.selectedProduct) {
        const inventoryResult = InventoryAgent.checkInventory(context.selectedProduct.id);
        
        if (inventoryResult.inStock) {
          const reservation = InventoryAgent.reserveForPickup(context.selectedProduct.id);
          responseContent = reservation.message;
          updatedContext.reservationConfirmed = true;
        } else {
          responseContent = inventoryResult.message;
        }
        newStage = JourneyStage.INVENTORY;
        updatedContext.inventoryChecked = true;
      } else {
        responseContent = "I don't see a product selected yet. Would you like me to show you some recommendations first?";
      }
      break;
    }
    
    case "PAYMENT": {
      if (context.selectedProduct) {
        // Call Payment Agent
        const paymentResult = PaymentAgent.processPayment(context.selectedProduct);
        responseContent = paymentResult.message;
        
        if (paymentResult.success) {
          updatedContext.orderConfirmed = true;
          updatedContext.discountApplied = paymentResult.discountApplied;
          newStage = JourneyStage.CONFIRMED;
        } else {
          newStage = JourneyStage.PAYMENT;
        }
      } else {
        responseContent = "I'd be happy to help you complete your purchase, but I don't see a product selected. Would you like me to show you some recommendations?";
      }
      break;
    }
    
    case "THANKS": {
      if (context.orderConfirmed) {
        responseContent = "You're welcome! Thank you for shopping with ABFRL. Your order is being prepared and you'll receive a confirmation email shortly. Is there anything else I can help you with today?";
      } else {
        responseContent = "You're welcome! Is there anything else I can help you find today?";
      }
      break;
    }
    
    default: {
      // Provide stage-appropriate guidance
      switch (context.journeyStage) {
        case JourneyStage.BROWSING:
          responseContent = "I'm here to help you find the perfect outfit. Try telling me what you're looking for, like 'Looking for festive shoes' or 'Show me formal wear for a wedding'.";
          break;
        case JourneyStage.RECOMMENDATION:
          responseContent = "Would you like to select one of these products? Just say 'I'll take the first one', click the Select button, or mention which product you prefer.";
          break;
        case JourneyStage.INVENTORY:
          responseContent = "Would you like to proceed with the reservation and payment? Just say 'Yes' or 'Proceed' to continue.";
          break;
        case JourneyStage.PAYMENT:
          responseContent = "Would you like to complete your purchase? Just confirm and I'll process your payment.";
          break;
        case JourneyStage.CONFIRMED:
          responseContent = "Your order is confirmed! Is there anything else I can help you find today?";
          break;
        default:
          responseContent = "I'm your AI shopping assistant. How can I help you today? You can ask me about our products, check availability, or complete a purchase.";
      }
    }
  }
  
  // Create response message
  const response: Message = {
    id: `msg_${Date.now()}`,
    role: "assistant",
    content: responseContent,
    timestamp: new Date().toISOString(),
    products,
  };
  
  // Update context
  updatedContext.journeyStage = newStage;
  updatedContext.messages = [...context.messages, response];
  
  return { response, updatedContext };
}

export const SalesOrchestrator = {
  processMessage,
  detectIntent,
};
