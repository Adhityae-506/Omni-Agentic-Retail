import { Sparkles, User } from "lucide-react";
import type { Message, Product } from "@shared/schema";
import { ProductCard } from "./ProductCard";

interface ChatMessageProps {
  message: Message;
  onProductSelect?: (product: Product) => void;
  selectedProductId?: string;
}

export function ChatMessage({ message, onProductSelect, selectedProductId }: ChatMessageProps) {
  const isUser = message.role === "user";
  const isTyping = message.isTyping;

  return (
    <div
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
      data-testid={`message-${message.id}`}
    >
      <div
        className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground"
        }`}
      >
        {isUser ? (
          <User className="w-5 h-5" />
        ) : (
          <Sparkles className="w-5 h-5" />
        )}
      </div>

      <div
        className={`flex flex-col gap-2 max-w-[85%] lg:max-w-[75%] ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`px-4 py-3 rounded-2xl shadow-sm ${
            isUser
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "bg-card border border-card-border text-card-foreground rounded-tl-sm"
          }`}
        >
          {isTyping ? (
            <div className="flex items-center gap-1.5 py-1 px-2">
              <div className="w-2 h-2 rounded-full bg-current animate-pulse" />
              <div className="w-2 h-2 rounded-full bg-current animate-pulse [animation-delay:150ms]" />
              <div className="w-2 h-2 rounded-full bg-current animate-pulse [animation-delay:300ms]" />
            </div>
          ) : (
            <p className="text-base whitespace-pre-wrap">{message.content}</p>
          )}
        </div>

        {message.products && message.products.length > 0 && (
          <div className="flex flex-wrap gap-3 mt-2">
            {message.products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onProductSelect || (() => {})}
                isSelected={selectedProductId === product.id}
              />
            ))}
          </div>
        )}

        <span className="text-xs text-muted-foreground px-1">
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}
