import { useState } from "react";
import { Star, Trash2, MessageSquare } from "lucide-react";
import { Link } from "wouter";
import {
  useListMyReviews,
  useDeleteReview,
  getListMyReviewsQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function CollectionPage() {
  const { data: reviews, isLoading } = useListMyReviews();
  const deleteMutation = useDeleteReview();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = (id: number) => {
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">マイレビュー</h1>
        <p className="text-muted-foreground mt-1">あなたのチョコレートレビュー履歴</p>
      </div>

      {isLoading ? (
        <div className="py-20 text-center text-muted-foreground">読み込み中...</div>
      ) : reviews && reviews.length > 0 ? (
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
                  onClick={() => handleDelete(review.id)}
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
      ) : (
        <div className="py-20 text-center bg-muted/20 rounded-3xl border border-dashed border-border">
          <p className="text-muted-foreground mb-4">まだレビューがありません。</p>
          <Button asChild>
            <Link href="/search">チョコレートを探す</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
