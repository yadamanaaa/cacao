import { Link } from "wouter";
import { Plus, Check, MapPin, Percent, AlertTriangle, Heart } from "lucide-react";
import {
  type ProductWithBrand,
  useCheckWishlist,
  useAddToWishlist,
  useRemoveFromWishlist,
  getCheckWishlistQueryKey,
  getListWishlistQueryKey,
} from "@workspace/api-client-react";
import { useCompare } from "@/hooks/use-compare-store";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: ProductWithBrand;
  showCompare?: boolean;
  showWishlist?: boolean;
}

export function ProductCard({ product, showCompare = true, showWishlist = true }: ProductCardProps) {
  const { toggleCompare, isComparing } = useCompare();
  const comparing = isComparing(product.id);
  const isPending = product.status === "pending";
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: wishlistCheck } = useCheckWishlist(product.id, {
    query: {
      queryKey: getCheckWishlistQueryKey(product.id),
      enabled: showWishlist && !!user,
    },
  });
  const addMutation = useAddToWishlist();
  const removeMutation = useRemoveFromWishlist();

  const wishlisted = wishlistCheck?.wishlisted ?? false;
  const pendingMutation = addMutation.isPending || removeMutation.isPending;

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast({
        title: "ログインが必要です",
        description: "食べたいリストに追加するにはログインしてください。",
        variant: "destructive",
      });
      return;
    }
    if (pendingMutation) return;

    const invalidate = () => {
      queryClient.invalidateQueries({ queryKey: getCheckWishlistQueryKey(product.id) });
      queryClient.invalidateQueries({ queryKey: getListWishlistQueryKey() });
    };

    if (wishlisted) {
      removeMutation.mutate(
        { productId: product.id },
        {
          onSuccess: () => {
            invalidate();
            toast({ title: "食べたいリストから削除しました" });
          },
          onError: (err: any) => {
            invalidate();
            toast({
              title: "削除に失敗しました",
              description: err?.message ?? "もう一度お試しください。",
              variant: "destructive",
            });
          },
        }
      );
    } else {
      addMutation.mutate(
        { data: { productId: product.id } },
        {
          onSuccess: () => {
            invalidate();
            toast({ title: "食べたいリストに追加しました" });
          },
          onError: (err: any) => {
            invalidate();
            const status = err?.status ?? err?.response?.status;
            if (status === 409) {
              toast({ title: "すでに追加済みです" });
            } else if (status === 401) {
              toast({
                title: "ログインが必要です",
                description: "セッションが切れた可能性があります。再ログインしてください。",
                variant: "destructive",
              });
            } else {
              toast({
                title: "追加に失敗しました",
                description: err?.message ?? "もう一度お試しください。",
                variant: "destructive",
              });
            }
          },
        }
      );
    }
  };

  return (
    <div className="group relative bg-card rounded-2xl overflow-hidden border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 flex flex-col h-full">
      {isPending && (
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-900/80 text-yellow-300 text-[10px] font-medium backdrop-blur-md">
          <AlertTriangle className="w-3 h-3" />
          未確認の商品です
        </div>
      )}

      <div className="absolute top-3 right-3 z-10 flex gap-2">
        {showWishlist && user && (
          <button
            onClick={handleToggleWishlist}
            className={cn(
              "p-2 rounded-full backdrop-blur-md transition-all duration-300 shadow-sm",
              wishlisted
                ? "bg-red-500/90 text-white"
                : "bg-background/80 text-muted-foreground hover:bg-background hover:text-red-400"
            )}
          >
            <Heart className={cn("w-4 h-4", wishlisted && "fill-current")} />
          </button>
        )}
        {showCompare && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleCompare(product.id);
            }}
            className={cn(
              "p-2 rounded-full backdrop-blur-md transition-all duration-300 shadow-sm",
              comparing
                ? "bg-primary text-primary-foreground"
                : "bg-background/80 text-muted-foreground hover:bg-background hover:text-primary"
            )}
          >
            {comparing ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
        )}
      </div>

      <Link href={`/product/${product.id}`} className="flex flex-col h-full">
        <div className="aspect-[4/3] w-full bg-muted/30 relative overflow-hidden">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl bg-secondary/20">
              🍫
            </div>
          )}
          <div className="absolute bottom-2 left-2 flex gap-2">
            <span className="bg-background/90 backdrop-blur text-xs font-medium px-2 py-1 rounded-md text-foreground shadow-sm">
              {product.category}
            </span>
          </div>
        </div>

        <div className="p-4 flex flex-col flex-1">
          <p className="text-xs text-muted-foreground font-medium mb-1 tracking-wider uppercase">
            {product.brandName}
          </p>
          <h3 className="font-serif text-lg font-bold text-foreground leading-tight mb-3 line-clamp-2">
            {product.name}
          </h3>

          <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
            {product.origin && (
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-primary/60" />
                <span>{product.origin}</span>
              </div>
            )}
            {product.cacaoPercentage && (
              <div className="flex items-center gap-1.5">
                <Percent className="w-4 h-4 text-primary/60" />
                <span>{product.cacaoPercentage}%</span>
              </div>
            )}
          </div>

          {product.flavorProfile && product.flavorProfile.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {product.flavorProfile.slice(0, 3).map((flavor, i) => (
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
