import { useState } from "react";
import { Star, Trash2, MessageSquare, Heart, MapPin, Percent, X } from "lucide-react";
import { Link } from "wouter";
import {
  useListMyReviews,
  useDeleteReview,
  getListMyReviewsQueryKey,
  useListWishlist,
  useRemoveFromWishlist,
  getListWishlistQueryKey,
  getCheckWishlistQueryKey,
  type MyReview,
  type WishlistItem,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type Tab = "reviewed" | "wishlist";

export default function CollectionPage() {
  const [tab, setTab] = useState<Tab>("reviewed");
  const { data: reviews, isLoading: reviewsLoading } = useListMyReviews();
  const { data: wishlist, isLoading: wishlistLoading } = useListWishlist({
    query: { queryKey: getListWishlistQueryKey() },
  });
  const deleteMutation = useDeleteReview();
  const removeWishlistMutation = useRemoveFromWishlist();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDeleteReview = (id: number) => {
    if (!confirm("このレビューを削除しますか？")) return;
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMyReviewsQueryKey() });
          toast({ title: "レビューを削除しました" });
        },
      }
    );
  };

  const handleRemoveWishlist = (productId: number) => {
    removeWishlistMutation.mutate(
      { productId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListWishlistQueryKey() });
          queryClient.invalidateQueries({ queryKey: getCheckWishlistQueryKey(productId) });
          toast({ title: "リストから削除しました" });
        },
      }
    );
  };

  const isLoading = tab === "reviewed" ? reviewsLoading : wishlistLoading;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">マイリスト</h1>
        <p className="text-muted-foreground mt-1">あなたのチョコレートコレクション</p>
      </div>

      <div className="flex gap-1 bg-card/50 p-1 rounded-xl border border-border">
        <button
          onClick={() => setTab("reviewed")}
          className={cn(
            "flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all",
            tab === "reviewed"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          🍫 食べた ({reviews?.length ?? 0})
        </button>
        <button
          onClick={() => setTab("wishlist")}
          className={cn(
            "flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all",
            tab === "wishlist"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Heart className="w-4 h-4 inline mr-1.5 -mt-0.5" />
          食べたい ({wishlist?.length ?? 0})
        </button>
      </div>

      {isLoading ? (
        <div className="py-20 text-center text-muted-foreground">読み込み中...</div>
      ) : tab === "reviewed" ? (
        <ReviewedTab
          reviews={reviews ?? []}
          onDelete={handleDeleteReview}
        />
      ) : (
        <WishlistTab
          items={wishlist ?? []}
          onRemove={handleRemoveWishlist}
        />
      )}
    </div>
  );
}

interface ReviewedTabProps {
  reviews: MyReview[];
  onDelete: (id: number) => void;
}

function ReviewedTab({ reviews, onDelete }: ReviewedTabProps) {
  if (reviews.length === 0) {
    return (
      <div className="py-20 text-center bg-muted/20 rounded-3xl border border-dashed border-border">
        <p className="text-muted-foreground mb-4">まだレビューがありません。</p>
        <Button asChild>
          <Link href="/search">チョコレートを探す</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {reviews.map((review) => (
        <div
          key={review.id}
          className="bg-card border border-border p-4 rounded-2xl shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex justify-between items-start">
            <div>
              <Link href={`/product/${review.productId}`}>
                <h3 className="font-serif text-lg font-bold hover:text-primary transition-colors">
                  {review.productName}
                </h3>
              </Link>
              <div className="flex items-center gap-1 mt-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${s <= review.rating ? "fill-accent text-accent" : "text-muted"}`}
                  />
                ))}
                <span className="text-xs text-muted-foreground ml-1">
                  {review.reviewedAt
                    ? new Date(review.reviewedAt).toLocaleDateString("ja-JP")
                    : ""}
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(review.id)}
              className="text-muted-foreground hover:text-destructive shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>

          {review.comment && (
            <div className="mt-3 bg-secondary/30 p-3 rounded-xl border border-border flex items-start gap-3">
              <MessageSquare className="w-4 h-4 text-primary/60 mt-0.5 shrink-0" />
              <p className="text-sm text-foreground/80">{review.comment}</p>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="px-2 py-1 bg-secondary rounded-md">
              甘さ: {review.sweetness}/5
            </span>
            <span className="px-2 py-1 bg-secondary rounded-md">
              苦み: {review.bitterness}/5
            </span>
            {review.textures.map((t) => (
              <span key={t} className="px-2 py-1 bg-primary/10 text-primary rounded-md">
                {t}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

interface WishlistTabProps {
  items: WishlistItem[];
  onRemove: (productId: number) => void;
}

function WishlistTab({ items, onRemove }: WishlistTabProps) {
  if (items.length === 0) {
    return (
      <div className="py-20 text-center bg-muted/20 rounded-3xl border border-dashed border-border">
        <div className="text-4xl mb-3">💛</div>
        <p className="text-muted-foreground mb-1">食べたいリストはまだ空です。</p>
        <p className="text-sm text-muted-foreground mb-4">
          図鑑でチョコレートを探して、ハートボタンで追加しましょう。
        </p>
        <Button asChild>
          <Link href="/search">図鑑で探す</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <Link
          key={item.id}
          href={`/product/${item.productId}`}
          className="block"
        >
          <div className="bg-card border border-border rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-primary/20 transition-all flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-secondary/20 flex items-center justify-center text-2xl shrink-0 overflow-hidden">
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                "🍫"
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-muted-foreground tracking-wider uppercase">
                {item.brandName}
              </p>
              <h3 className="font-serif font-bold text-foreground truncate">{item.name}</h3>
              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                <span>{item.category}</span>
                {item.origin && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {item.origin}
                  </span>
                )}
                {item.cacaoPercentage && (
                  <span className="flex items-center gap-1">
                    <Percent className="w-3 h-3" />
                    {item.cacaoPercentage}%
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onRemove(item.productId);
              }}
              className="p-2 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
              title="リストから削除"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </Link>
      ))}
    </div>
  );
}
