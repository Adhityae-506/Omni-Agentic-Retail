import { useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { JourneyPanel } from "@/components/JourneyPanel";
import { ChatInterface } from "@/components/ChatInterface";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { apiRequest } from "@/lib/queryClient";
import type { Message, Product, JourneyStageType, ChatResponse, SessionContext } from "@shared/schema";
import { JourneyStage } from "@shared/schema";

function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export default function Home() {
  const [sessionId] = useState(() => generateSessionId());
  const [messages, setMessages] = useState<Message[]>([]);
  const [journeyStage, setJourneyStage] = useState<JourneyStageType>(JourneyStage.BROWSING);
  const [selectedProductId, setSelectedProductId] = useState<string | undefined>();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest<ChatResponse>("POST", "/api/chat", {
        sessionId,
        message,
      });
      return response;
    },
    onSuccess: (data) => {
      // Sync with full backend context if available
      if (data.context) {
        // Use backend messages as source of truth (filter out typing indicators)
        const backendMessages = data.context.messages.filter((m: Message) => !m.isTyping);
        setMessages(backendMessages);
        setJourneyStage(data.context.journeyStage);
        if (data.context.selectedProduct) {
          setSelectedProductId(data.context.selectedProduct.id);
        }
      } else {
        // Fallback to appending response
        setMessages((prev) =>
          prev.filter((m) => !m.isTyping).concat(data.response)
        );
        setJourneyStage(data.journeyStage);
      }
    },
    onError: (error) => {
      console.error("Chat error:", error);
      setMessages((prev) =>
        prev.filter((m) => !m.isTyping).concat({
          id: `error_${Date.now()}`,
          role: "assistant",
          content: "I apologize, but I encountered an issue. Please try again.",
          timestamp: new Date().toISOString(),
        })
      );
    },
  });

  const handleSendMessage = useCallback(
    (content: string) => {
      const userMessage: Message = {
        id: `user_${Date.now()}`,
        role: "user",
        content,
        timestamp: new Date().toISOString(),
      };

      const typingMessage: Message = {
        id: `typing_${Date.now()}`,
        role: "assistant",
        content: "",
        timestamp: new Date().toISOString(),
        isTyping: true,
      };

      setMessages((prev) => [...prev, userMessage, typingMessage]);
      chatMutation.mutate(content);
    },
    [chatMutation]
  );

  const handleProductSelect = useCallback(
    (product: Product) => {
      setSelectedProductId(product.id);
      handleSendMessage(`I'd like to select "${product.name}"`);
    },
    [handleSendMessage]
  );

  return (
    <div className="flex h-screen bg-background" data-testid="home-page">
      <div className="hidden lg:block w-[300px] flex-shrink-0">
        <JourneyPanel currentStage={journeyStage} />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <Header
            onMenuClick={() => setMobileMenuOpen(true)}
            showMenuButton={true}
            sessionId={sessionId}
          />
          <SheetContent side="left" className="w-[300px] p-0">
            <JourneyPanel currentStage={journeyStage} />
          </SheetContent>
        </Sheet>

        <main className="flex-1 overflow-hidden">
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            onProductSelect={handleProductSelect}
            selectedProductId={selectedProductId}
            isLoading={chatMutation.isPending}
          />
        </main>
      </div>
    </div>
  );
}
