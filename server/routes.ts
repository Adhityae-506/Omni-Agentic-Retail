/**
 * API ROUTES
 * 
 * Endpoints for the Agentic AI Sales Assistant:
 * - POST /api/chat - Send message and receive AI response
 * - GET /api/context/:sessionId - Get current session context
 * 
 * All routes use the modular agent architecture through the Sales Orchestrator.
 */

import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { SalesOrchestrator } from "./agents/salesOrchestrator";
import { chatRequestSchema, type ChatResponse, type Message } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  /**
   * POST /api/chat
   * Main chat endpoint for conversational AI interaction
   * 
   * Request body:
   * - sessionId: Unique session identifier
   * - message: User's message text
   * 
   * Response:
   * - sessionId: Echo of session ID
   * - response: AI assistant's response message
   * - journeyStage: Current stage in customer journey
   * - context: Optional full session context
   */
  app.post("/api/chat", async (req, res) => {
    try {
      // Validate request body
      const parseResult = chatRequestSchema.safeParse(req.body);
      
      if (!parseResult.success) {
        return res.status(400).json({
          error: "Invalid request",
          details: parseResult.error.errors,
        });
      }
      
      const { sessionId, message } = parseResult.data;
      
      // Get or create session context
      let context = await storage.getSessionContext(sessionId);
      if (!context) {
        context = await storage.createSessionContext(sessionId);
      }
      
      // Create user message (orchestrator will add it to context)
      const userMessage: Message = {
        id: `user_${Date.now()}`,
        role: "user",
        content: message,
        timestamp: new Date().toISOString(),
      };
      
      // Add user message to context before processing
      const contextWithUserMessage = {
        ...context,
        messages: [...context.messages, userMessage],
      };
      
      // Process message through Sales Orchestrator
      const { response, updatedContext } = SalesOrchestrator.processMessage(
        message,
        contextWithUserMessage
      );
      
      // Update session context in storage
      await storage.updateSessionContext(updatedContext);
      
      // Return response with full context for frontend sync
      const chatResponse: ChatResponse = {
        sessionId,
        response,
        journeyStage: updatedContext.journeyStage,
        context: updatedContext,
      };
      
      return res.json(chatResponse);
    } catch (error) {
      console.error("Chat error:", error);
      return res.status(500).json({
        error: "Internal server error",
        message: "Failed to process chat message",
      });
    }
  });
  
  /**
   * GET /api/context/:sessionId
   * Retrieves the current session context
   * 
   * Useful for:
   * - Reconnecting to an existing session
   * - Debugging and monitoring
   * - Restoring conversation state
   */
  app.get("/api/context/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      
      const context = await storage.getSessionContext(sessionId);
      
      if (!context) {
        return res.status(404).json({
          error: "Session not found",
          message: `No session found with ID: ${sessionId}`,
        });
      }
      
      return res.json(context);
    } catch (error) {
      console.error("Context retrieval error:", error);
      return res.status(500).json({
        error: "Internal server error",
        message: "Failed to retrieve session context",
      });
    }
  });
  
  /**
   * POST /api/session/new
   * Creates a new session explicitly
   * 
   * Useful for resetting conversation or starting fresh
   */
  app.post("/api/session/new", async (req, res) => {
    try {
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const context = await storage.createSessionContext(sessionId);
      
      return res.json({
        sessionId,
        context,
        message: "New session created successfully",
      });
    } catch (error) {
      console.error("Session creation error:", error);
      return res.status(500).json({
        error: "Internal server error",
        message: "Failed to create new session",
      });
    }
  });

  return httpServer;
}
