import type { SessionContext, Message } from "@shared/schema";
import { JourneyStage } from "@shared/schema";
import { randomUUID } from "crypto";

/**
 * STORAGE INTERFACE
 * 
 * Provides session-based context persistence for the agentic AI system.
 * Uses in-memory storage for demonstration purposes.
 * 
 * In production, this could be replaced with Redis, PostgreSQL, or
 * any persistent storage solution.
 */

export interface IStorage {
  // Session context management
  getSessionContext(sessionId: string): Promise<SessionContext | undefined>;
  createSessionContext(sessionId: string): Promise<SessionContext>;
  updateSessionContext(context: SessionContext): Promise<SessionContext>;
  addMessageToSession(sessionId: string, message: Message): Promise<void>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, SessionContext>;

  constructor() {
    this.sessions = new Map();
  }

  async getSessionContext(sessionId: string): Promise<SessionContext | undefined> {
    return this.sessions.get(sessionId);
  }

  async createSessionContext(sessionId: string): Promise<SessionContext> {
    const context: SessionContext = {
      sessionId,
      journeyStage: JourneyStage.BROWSING,
      channel: "online",
      messages: [],
      orderConfirmed: false,
      recommendationsShown: false,
      inventoryChecked: false,
      reservationConfirmed: false,
    };
    this.sessions.set(sessionId, context);
    return context;
  }

  async updateSessionContext(context: SessionContext): Promise<SessionContext> {
    this.sessions.set(context.sessionId, context);
    return context;
  }

  async addMessageToSession(sessionId: string, message: Message): Promise<void> {
    const context = this.sessions.get(sessionId);
    if (context) {
      context.messages.push(message);
      this.sessions.set(sessionId, context);
    }
  }
}

export const storage = new MemStorage();
