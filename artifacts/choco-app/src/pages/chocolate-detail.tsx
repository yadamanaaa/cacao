import { useMemo, useState } from "react";
import { useRoute } from "wouter";
import { ArrowLeft, Heart, Star, MapPin, ChevronDown, ChevronUp } from "lucide-react";
import {
  useGetChocolate,
  useCreateChocolateLog,
  useListChocolateReviews,
  getListChocolateLogsQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ReviewForm, SensoryAverageBar } from "@/components/review-form";
import { ShopPicker } from "@/components/shop-picker";

export default function ChocolateDetailPage() {
  const [match, params] = useRoute("/chocolate/:id");
  const id = parseInt(params?.id || "0", 10);

  const { data: chocolate, isLoading, isError } = useGetChocolate(id);
  const { data: reviews } = useListChocolateReviews(id);
  const addLogMutation = useCreateChocolateLog();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showShopPicker, setShowShopPicker] = useState(false);
  const [shopData, setShopData] = useState<{
    shopName: string;
    shopPlaceId: string;
    shopLat: number;
    shopLng: number;
  } | null>(null);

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
  if (isError || !chocolate)
    return <div className="py-20 text-center text-destructive">チョコレートが見つかりませんでした</div>;

  const handleAddLog = (type: "eaten" | "wishlist") => {
    const logData: any = { chocolateId: chocolate.id, type };
    if (shopData && type === "eaten") {
      logData.shopName = shopData.shopName;
      logData.shopPlaceId = shopData.shopPlaceId;
      logData.shopLat = shopData.shopLat;
      logData.shopLng = shopData.shopLng;
    }
    addLogMutation.mutate(
      { data: logData },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListChocolateLogsQueryKey() });
          toast({
            title: type === "eaten" ? "食べた！に追加しました" : "食べたいリストに追加しました",
            description: "マイリストに保存されました。",
          });
          setShopData(null);
          setShowShopPicker(false);
        },
      }
    );
  };

  return (
    <div className="space-y-0 pb-10">
      <Button variant="ghost" onClick={() => window.history.back()} className="mb-4">
        <ArrowLeft className="w-4 h-4 mr-2" /> 戻る
      </Button>

      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-card to-secondary px-6 py-10 md:py-14 text-foreground border border-border mb-8">
        <div className="absolute top-4 right-6 text-[120px] font-serif font-bold opacity-5 leading-none select-none text-primary">
          {chocolate.cacaoPercentage}%
        </div>
        <div className="relative z-10">
          <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-1">
            {chocolate.brand} · {chocolate.origin}
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-bold leading-tight mb-3">
            {chocolate.name}
          </h1>
          <p className="text-sm text-muted-foreground mb-4">
            {chocolate.brand} · カカオ{chocolate.cacaoPercentage}%
          </p>
          <div className="flex flex-wrap gap-2">
            {chocolate.flavorProfile.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 text-xs font-medium rounded-full border border-primary/30 bg-primary/10 text-primary"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-4">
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
            <ShopPicker value={shopData} onChange={setShopData} />
          </div>
        )}
      </div>

      <div className="flex gap-3 mb-10">
        <Button
          className="flex-1 rounded-2xl py-6 text-base font-bold"
          variant="default"
          onClick={() => handleAddLog("eaten")}
          disabled={addLogMutation.isPending}
        >
          <CheckCircleIcon className="w-5 h-5 mr-2" /> 食べた！
        </Button>
        <Button
          className="flex-1 rounded-2xl py-6 text-base font-bold border-2 border-primary text-primary hover:bg-primary/10"
          variant="outline"
          onClick={() => handleAddLog("wishlist")}
          disabled={addLogMutation.isPending}
        >
          <Heart className="w-5 h-5 mr-2" /> 食べたい
        </Button>
      </div>

      <section className="mb-10">
        <SectionHeader label="OFFICIAL INFO" sub="メーカー公式情報" />
        <div className="grid grid-cols-2 gap-x-8 gap-y-5 mt-6">
          <InfoItem label="形状" value={chocolate.shape || chocolate.category} />
          <InfoItem label="カカオ含有量" value={`${chocolate.cacaoPercentage}%`} />
          <InfoItem label="原材料" value={chocolate.ingredients || "—"} full />
          <InfoItem label="原産地" value={chocolate.origin} />
          <InfoItem label="甘さレベル" value={chocolate.sweetnessLevel ? `${"🍯".repeat(chocolate.sweetnessLevel)} (${chocolate.sweetnessLevel}/5)` : "—"} />
          <InfoItem label="ビターレベル" value={chocolate.bitternessLevel ? `${"🖤".repeat(chocolate.bitternessLevel)} (${chocolate.bitternessLevel}/5)` : "—"} />
          <InfoItem label="価格帯" value={chocolate.price || "—"} />
          <InfoItem label="販売チャネル" value={chocolate.salesChannel || "—"} full />
          <InfoItem label="製法" value={chocolate.method || "—"} full />
        </div>
      </section>

      <section className="mb-10">
        <SectionHeader label="STORY & PHILOSOPHY" sub="ブランドの思想" />
        <p className="mt-6 text-foreground/80 leading-relaxed">{chocolate.description}</p>
        <div className="mt-4 bg-secondary/10 p-5 rounded-2xl border border-secondary/20">
          <p className="text-sm text-foreground/80 leading-relaxed italic">
            {chocolate.brandStory}
          </p>
        </div>
        {chocolate.certifications && chocolate.certifications.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {chocolate.certifications.map((cert) => (
              <span
                key={cert}
                className="px-3 py-1.5 text-xs rounded-full border border-green-700 bg-green-900/30 text-green-400 font-medium"
              >
                ✓ {cert}
              </span>
            ))}
          </div>
        )}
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

      <section className="mb-10">
        <SectionHeader label="YOUR REVIEW" sub="あなたの評価を投稿" />
        <div className="mt-6">
          <ReviewForm chocolateId={id} />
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

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
