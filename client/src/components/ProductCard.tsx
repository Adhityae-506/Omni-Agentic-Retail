import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, MapPin } from "lucide-react";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  isSelected?: boolean;
}

export function ProductCard({ product, onSelect, isSelected }: ProductCardProps) {
  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Card
      className={`overflow-visible w-full max-w-[280px] transition-all duration-200 ${
        isSelected ? "ring-2 ring-primary shadow-md" : ""
      }`}
      data-testid={`card-product-${product.id}`}
    >
      <div className="aspect-square bg-muted rounded-t-lg flex items-center justify-center relative overflow-hidden">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <ShoppingBag className="w-12 h-12" />
            <span className="text-xs">{product.category}</span>
          </div>
        )}
        {discountPercent > 0 && (
          <Badge
            variant="destructive"
            className="absolute top-3 right-3"
          >
            {discountPercent}% OFF
          </Badge>
        )}
      </div>

      <div className="p-4 space-y-3">
        <div>
          <h3 className="text-base font-medium text-foreground line-clamp-2">
            {product.name}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {product.reason}
          </p>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-xl font-semibold text-foreground">
            ₹{product.price.toLocaleString()}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-sm text-muted-foreground line-through">
              ₹{product.originalPrice.toLocaleString()}
            </span>
          )}
        </div>

        {product.inStock ? (
          <div className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span>In Stock</span>
            {product.pickupTime && (
              <>
                <span className="text-muted-foreground">•</span>
                <MapPin className="w-3 h-3" />
                <span>{product.pickupTime}</span>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-destructive">
            <div className="w-2 h-2 rounded-full bg-destructive" />
            <span>Out of Stock</span>
          </div>
        )}

        <Button
          onClick={() => onSelect(product)}
          className="w-full"
          variant={isSelected ? "secondary" : "default"}
          data-testid={`button-select-${product.id}`}
        >
          {isSelected ? "Selected" : "Select This"}
        </Button>
      </div>
    </Card>
  );
}
