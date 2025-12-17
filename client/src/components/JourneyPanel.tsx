import { Check, Search, ShoppingBag, Package, CreditCard, CheckCircle } from "lucide-react";
import type { JourneyStageType } from "@shared/schema";
import { JourneyStage } from "@shared/schema";

interface JourneyPanelProps {
  currentStage: JourneyStageType;
}

const stages = [
  { key: JourneyStage.BROWSING, label: "Browsing", icon: Search },
  { key: JourneyStage.RECOMMENDATION, label: "Recommendation", icon: ShoppingBag },
  { key: JourneyStage.INVENTORY, label: "Inventory Check", icon: Package },
  { key: JourneyStage.PAYMENT, label: "Payment", icon: CreditCard },
  { key: JourneyStage.CONFIRMED, label: "Order Confirmed", icon: CheckCircle },
];

export function JourneyPanel({ currentStage }: JourneyPanelProps) {
  const currentIndex = stages.findIndex((s) => s.key === currentStage);

  return (
    <div className="h-full bg-card border-r border-card-border flex flex-col" data-testid="panel-journey">
      <div className="p-6 border-b border-card-border">
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Customer Journey
        </h2>
      </div>

      <div className="flex-1 p-6">
        <div className="space-y-1">
          {stages.map((stage, index) => {
            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;
            const isUpcoming = index > currentIndex;
            const Icon = stage.icon;

            return (
              <div key={stage.key} className="relative">
                {index < stages.length - 1 && (
                  <div
                    className={`absolute left-5 top-10 w-0.5 h-8 transition-colors duration-300 ${
                      isCompleted ? "bg-primary" : "bg-border"
                    }`}
                    aria-hidden="true"
                  />
                )}

                <div
                  className={`flex items-center gap-4 p-3 rounded-lg transition-all duration-300 ${
                    isCurrent
                      ? "bg-primary/10 border-l-4 border-l-primary"
                      : ""
                  }`}
                  data-testid={`stage-${stage.key}`}
                >
                  <div
                    className={`relative flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                      isCompleted
                        ? "bg-primary border-primary text-primary-foreground"
                        : isCurrent
                        ? "bg-background border-primary text-primary ring-4 ring-primary/20"
                        : "bg-muted border-border text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-medium transition-colors duration-300 ${
                        isCompleted || isCurrent
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {stage.label}
                    </p>
                    {isCurrent && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Current stage
                      </p>
                    )}
                    {isCompleted && (
                      <p className="text-xs text-primary mt-0.5">
                        Completed
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-6 border-t border-card-border">
        <div className="text-xs text-muted-foreground space-y-1">
          <p className="font-medium text-foreground">Agentic AI Demo</p>
          <p>EY Techathon 6.0 - ABFRL</p>
        </div>
      </div>
    </div>
  );
}
