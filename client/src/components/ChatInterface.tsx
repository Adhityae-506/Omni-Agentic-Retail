import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import type { Message, Product } from "@shared/schema";

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  onProductSelect: (product: Product) => void;
  selectedProductId?: string;
  isLoading?: boolean;
}

export function ChatInterface({
  messages,
  onSendMessage,
  onProductSelect,
  selectedProductId,
  isLoading,
}: ChatInterfaceProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div className="flex flex-col h-full bg-background" data-testid="chat-interface">
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full" ref={scrollRef}>
          <div className="p-4 lg:p-6 space-y-6 pb-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <span className="text-3xl">
                    <svg viewBox="0 0 24 24" className="w-8 h-8 text-primary" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                    </svg>
                  </span>
                </div>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  Welcome to ABFRL Sales Assistant
                </h2>
                <p className="text-muted-foreground max-w-md">
                  I'm your AI-powered shopping assistant. Tell me what you're looking for, and I'll help you find the perfect products.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {[
                    "Looking for festive shoes",
                    "Show me casual shirts",
                    "Need formal wear for a wedding",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => onSendMessage(suggestion)}
                      className="px-4 py-2 text-sm rounded-full bg-muted text-muted-foreground hover-elevate active-elevate-2 transition-colors"
                      data-testid={`suggestion-${suggestion.split(" ")[0].toLowerCase()}`}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  onProductSelect={onProductSelect}
                  selectedProductId={selectedProductId}
                />
              ))
            )}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>
      </div>

      <ChatInput
        onSend={onSendMessage}
        disabled={isLoading}
        placeholder={isLoading ? "AI is thinking..." : "Type a message..."}
      />
    </div>
  );
}
