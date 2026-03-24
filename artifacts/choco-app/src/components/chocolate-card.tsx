import { Link } from "wouter";
import { Plus, Check, MapPin, Percent } from "lucide-react";
import { type Chocolate } from "@workspace/api-client-react";
import { useCompare } from "@/hooks/use-compare-store";
import { cn } from "@/lib/utils";

interface ChocolateCardProps {
  chocolate: Chocolate;
  showCompare?: boolean;
}

export function ChocolateCard({ chocolate, showCompare = true }: ChocolateCardProps) {
  const { toggleCompare, isComparing } = useCompare();
  const comparing = isComparing(chocolate.id);

  return (
    <div className="group relative bg-card rounded-2xl overflow-hidden border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 flex flex-col h-full">
      {showCompare && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleCompare(chocolate.id);
          }}
          className={cn(
            "absolute top-3 right-3 z-10 p-2 rounded-full backdrop-blur-md transition-all duration-300 shadow-sm",
            comparing 
              ? "bg-primary text-primary-foreground" 
              : "bg-background/80 text-muted-foreground hover:bg-background hover:text-primary"
          )}
        >
          {comparing ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </button>
      )}

      <Link href={`/chocolate/${chocolate.id}`} className="flex flex-col h-full">
        <div className="aspect-[4/3] w-full bg-muted/30 relative overflow-hidden">
          {chocolate.imageUrl ? (
            <img 
              src={chocolate.imageUrl} 
              alt={chocolate.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl bg-secondary/20">
              🍫
            </div>
          )}
          <div className="absolute bottom-2 left-2 flex gap-2">
            <span className="bg-background/90 backdrop-blur text-xs font-medium px-2 py-1 rounded-md text-foreground shadow-sm">
              {chocolate.category}
            </span>
          </div>
        </div>

        <div className="p-4 flex flex-col flex-1">
          <p className="text-xs text-muted-foreground font-medium mb-1 tracking-wider uppercase">
            {chocolate.brand}
          </p>
          <h3 className="font-serif text-lg font-bold text-foreground leading-tight mb-3 line-clamp-2">
            {chocolate.name}
          </h3>
          
          <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-primary/60" />
              <span>{chocolate.origin}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Percent className="w-4 h-4 text-primary/60" />
              <span>{chocolate.cacaoPercentage}%</span>
            </div>
          </div>
          
          {chocolate.flavorProfile && chocolate.flavorProfile.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {chocolate.flavorProfile.slice(0, 3).map((flavor, i) => (
                <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary/30 text-secondary-foreground">
                  {flavor}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </div>
  );
}
