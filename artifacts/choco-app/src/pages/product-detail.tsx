import { useMemo, useState } from "react";
import { useRoute } from "wouter";
import { ArrowLeft, Star, MapPin, ChevronDown, ChevronUp, Flag, AlertTriangle } from "lucide-react";
import {
  useGetProduct,
  useGetBrand,
  getGetBrandQueryKey,
  useListProductReviews,
  useCreateReviewReport,
  useGetProductAiSummary,
  getListProductReviewsQueryKey,
} from "@workspace/api-client-react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ReviewForm, SensoryAverageBar } from "@/components/review-form";
import { ShopPicker } from "@/components/shop-picker";

export default function ProductDetailPage() {
  const [match, params] = useRoute("/product/:id");
  const id = parseInt(params?.id || "0", 10);

  const { data: product, isLoading, isError } = useGetProduct(id);
  const brandId = product?.brandId ?? 0;
  const { data: brand } = useGetBrand(brandId, {
    query: { queryKey: getGetBrandQueryKey(brandId), enabled: !!product?.brandId },
  });
  const { data: reviews } = useListProductReviews(id);
  const { data: aiSummary, isLoading: aiSummaryLoading } = useGetProductAiSummary(id, {
    query: { enabled: id > 0 },
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showShopPicker, setShowShopPicker] = useState(false);
  const [storeData, setStoreData] = useState<{
    placeId: string;
    name: string;
    address?: string;
    lat?: number;
    lng?: number;
  } | null>(null);
  const [storeReady, setStoreReady] = useState(false);
  const [reportingReviewId, setReportingReviewId] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState("");
  const reportMutation = useCreateReviewReport();

  const avg = useMemo(() => {
    if (!reviews || reviews.length === 0) return null;
    const sum = (key: "sweetness" | "bitterness" | "rating") =>
      reviews.reduce((a, r) => a + r[key], 0) / reviews.length;
    return {
      rating: sum("rating"),
      sweetness: sum("sweetness"),
      bitterness: sum("bitterness"),
    };
  }, [reviews]);

  if (isLoading) return <div className="py-20 text-center">読み込み中...</div>;
  if (isError || !product)
    return <div className="py-20 text-center text-destructive">商品が見つかりませんでした</div>;

  const handleReport = (reviewId: number) => {
    if (!reportReason.trim()) {
      toast({ title: "通報理由を入力してください", variant: "destructive" });
      return;
    }
    reportMutation.mutate(
      { data: { reviewId, reason: reportReason } },
      {
        onSuccess: () => {
          toast({ title: "通報を送信しました" });
          setReportingReviewId(null);
          setReportReason("");
        },
      }
    );
  };

  const isPending = product.status === "pending";

  return (
    <div className="space-y-0 pb-10">
      <Button variant="ghost" onClick={() => window.history.back()} className="mb-4">
        <ArrowLeft className="w-4 h-4 mr-2" /> 戻る
      </Button>

      {isPending && (
        <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-yellow-900/30 border border-yellow-700/50 text-yellow-300 text-sm">
          <AlertTriangle className="w-4 h-4" />
          未確認の商品です — 管理者が承認するまで一般には表示されません
        </div>
      )}

      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-card to-secondary px-6 py-10 md:py-14 text-foreground border border-border mb-8">
        {product.cacaoPercentage && (
          <div className="absolute top-4 right-6 text-[120px] font-serif font-bold opacity-5 leading-none select-none text-primary">
            {product.cacaoPercentage}%
          </div>
        )}
        <div className="relative z-10">
          <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-1">
            {product.brandName} {product.origin ? `· ${product.origin}` : ""}
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-bold leading-tight mb-3">
            {product.name}
          </h1>
          <p className="text-sm text-muted-foreground mb-4">
            {product.brandName} {product.cacaoPercentage ? `· カカオ${product.cacaoPercentage}%` : ""}
          </p>
          {product.flavorProfile && product.flavorProfile.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.flavorProfile.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 text-xs font-medium rounded-full border border-primary/30 bg-primary/10 text-primary"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <section className="mb-10">
        <SectionHeader label="OFFICIAL INFO" sub="商品情報" />
        <div className="grid grid-cols-2 gap-x-8 gap-y-5 mt-6">
          <InfoItem label="カテゴリー" value={product.category} />
          {product.cacaoPercentage && <InfoItem label="カカオ含有量" value={`${product.cacaoPercentage}%`} />}
          {product.shape && <InfoItem label="形状" value={product.shape} />}
          {product.origin && <InfoItem label="原産地" value={product.origin} />}
          {product.ingredients && <InfoItem label="原材料" value={product.ingredients} full />}
          {product.sweetnessLevel && <InfoItem label="甘さレベル" value={`${"🍯".repeat(product.sweetnessLevel)} (${product.sweetnessLevel}/5)`} />}
          {product.bitternessLevel && <InfoItem label="ビターレベル" value={`${"🖤".repeat(product.bitternessLevel)} (${product.bitternessLevel}/5)`} />}
          {product.price && <InfoItem label="価格帯" value={product.price} />}
          {product.salesChannel && <InfoItem label="販売チャネル" value={product.salesChannel} full />}
          {product.method && <InfoItem label="製法" value={product.method} full />}
        </div>
      </section>

      {product.description && (
        <section className="mb-10">
          <SectionHeader label="DESCRIPTION" sub="商品について" />
          <p className="mt-6 text-foreground/80 leading-relaxed">{product.description}</p>
        </section>
      )}

      {product.certifications && product.certifications.length > 0 && (
        <div className="mb-10 flex flex-wrap gap-2">
          {product.certifications.map((cert) => (
            <span
              key={cert}
              className="px-3 py-1.5 text-xs rounded-full border border-green-700 bg-green-900/30 text-green-400 font-medium"
            >
              ✓ {cert}
            </span>
          ))}
        </div>
      )}

      {brand && (
        <section className="mb-10">
          <SectionHeader label="BRAND" sub="ブランド情報" />
          <div className="mt-6 bg-card border border-border rounded-2xl p-5 space-y-3">
            <h3 className="font-serif text-lg font-bold text-foreground">{brand.name}</h3>
            {brand.nameKana && (
              <p className="text-xs text-muted-foreground">{brand.nameKana}</p>
            )}
            <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
              {brand.country && (
                <div>
                  <span className="text-muted-foreground">国・地域: </span>
                  <span className="text-foreground">{brand.country}</span>
                </div>
              )}
            </div>
            {brand.description && (
              <p className="text-foreground/80 text-sm leading-relaxed">{brand.description}</p>
            )}
          </div>
        </section>
      )}

      <section className="mb-10">
        <SectionHeader label="REVIEW SUMMARY" sub="AIによるレビューまとめ" />
        <div className="mt-6 bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <div className="shrink-0 w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              {aiSummaryLoading ? (
                <p className="text-sm text-muted-foreground italic">レビューを分析しています...</p>
              ) : aiSummary?.summary ? (
                <>
                  <p className="text-foreground/90 leading-relaxed">{aiSummary.summary}</p>
                  <p className="text-[10px] text-muted-foreground mt-2">
                    {aiSummary.reviewCount}件のレビューを参考にAIが生成しました
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  まとめを生成するにはレビューが3件以上必要です（現在 {aiSummary?.reviewCount ?? 0} 件）。
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mb-10">
        <SectionHeader label="SENSORY AVERAGE" sub="ユーザー感覚評価の平均" />
        {avg ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-5 h-5 ${s <= Math.round(avg.rating) ? "fill-accent text-accent" : "text-muted"}`}
                />
              ))}
              <span className="text-sm text-muted-foreground ml-2">
                {avg.rating.toFixed(1)} ({reviews!.length}件)
              </span>
            </div>
            <SensoryAverageBar label="甘さ" leftLabel="控えめ" rightLabel="しっかり" value={avg.sweetness} />
            <SensoryAverageBar label="苦み" leftLabel="控えめ" rightLabel="しっかり" value={avg.bitterness} />
          </div>
        ) : (
          <p className="mt-6 text-muted-foreground bg-secondary/10 p-4 rounded-2xl border border-secondary/20">
            まだユーザー評価がありません。最初のレビューを投稿しましょう。
          </p>
        )}
      </section>

      {reviews && reviews.length > 0 && (
        <section className="mb-10">
          <SectionHeader label="USER REVIEWS" sub="ユーザーレビュー" />
          <div className="mt-6 space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="bg-card border border-border p-4 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground">{review.nickname}</span>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className={`w-3.5 h-3.5 ${s <= review.rating ? "fill-accent text-accent" : "text-muted"}`} />
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => setReportingReviewId(reportingReviewId === review.id ? null : review.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors p-1"
                    title="通報"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                </div>
                {review.storeId && (
                  review.storeId.startsWith("manual_") ? (
                    <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
                      <MapPin className="w-3 h-3 text-primary/60" />
                      <span>購入店舗あり</span>
                    </div>
                  ) : (
                    <a
                      href={`https://www.google.com/maps/place/?q=place_id:${review.storeId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-primary/80 hover:text-primary mb-2 transition-colors"
                    >
                      <MapPin className="w-3 h-3" />
                      <span className="underline underline-offset-2">購入店舗を見る</span>
                    </a>
                  )
                )}
                {review.comment && (
                  <p className="text-sm text-foreground/80 mb-2">{review.comment}</p>
                )}
                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  {review.textures.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-full bg-secondary/30 text-secondary-foreground">{t}</span>
                  ))}
                  {review.fillings.map((f) => (
                    <span key={f} className="px-2 py-0.5 rounded-full bg-secondary/30 text-secondary-foreground">{f}</span>
                  ))}
                </div>
                {reportingReviewId === review.id && (
                  <div className="mt-3 p-3 bg-destructive/5 border border-destructive/20 rounded-xl">
                    <p className="text-xs font-bold text-destructive mb-2">このレビューを通報</p>
                    <textarea
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="通報理由を入力..."
                      className="w-full px-3 py-2 rounded-lg bg-card border border-border text-sm outline-none focus:border-destructive min-h-[60px] resize-y"
                    />
                    <div className="flex gap-2 mt-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleReport(review.id)}
                        disabled={reportMutation.isPending}
                      >
                        送信
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => { setReportingReviewId(null); setReportReason(""); }}
                      >
                        キャンセル
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mb-10">
        <SectionHeader label="YOUR REVIEW" sub="あなたの評価を投稿" />
        <div className="mt-4 mb-4">
          <button
            onClick={() => setShowShopPicker(!showShopPicker)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <MapPin className="w-4 h-4" />
            <span>購入した店舗を記録する（任意）</span>
            {showShopPicker ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showShopPicker && (
            <div className="mt-3">
              <ShopPicker
                value={storeData}
                onChange={(s) => {
                  setStoreData(s);
                  if (!s) setStoreReady(false);
                }}
                onStoreReady={() => setStoreReady(true)}
              />
            </div>
          )}
        </div>
        <div>
          <ReviewForm
            productId={id}
            storeId={storeData?.placeId}
            disabled={!!storeData && !storeReady}
          />
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ label, sub }: { label: string; sub: string }) {
  return (
    <div className="border-t border-border pt-6">
      <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
        {label} — <span className="normal-case tracking-normal">{sub}</span>
      </p>
    </div>
  );
}

function InfoItem({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <div className={full ? "col-span-2" : ""}>
      <p className="text-[10px] text-muted-foreground mb-0.5">{label}</p>
      <p className="text-sm font-bold text-foreground">{value}</p>
    </div>
  );
}
