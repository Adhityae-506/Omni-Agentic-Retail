import { Sparkles, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  onMenuClick?: () => void;
  showMenuButton?: boolean;
  sessionId?: string;
}

export function Header({ onMenuClick, showMenuButton, sessionId }: HeaderProps) {
  return (
    <header
      className="h-16 flex items-center justify-between gap-4 px-4 lg:px-6 border-b border-border bg-background sticky top-0 z-50"
      data-testid="header"
    >
      <div className="flex items-center gap-3">
        {showMenuButton && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuClick}
            className="lg:hidden"
            data-testid="button-menu"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </Button>
        )}

        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground leading-tight">
              ABFRL Assistant
            </h1>
            <p className="text-xs text-muted-foreground leading-tight">
              Agentic AI Sales
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {sessionId && (
          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>Session Active</span>
          </div>
        )}
      </div>
    </header>
  );
}
