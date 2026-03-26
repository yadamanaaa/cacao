import { useState, useMemo } from "react";
import { useRoute } from "wouter";
import { ArrowLeft, Heart, Star, MapPin, Percent, Info } from "lucide-react";
import {
  useGetChocolate,
  useCreateChocolateLog,
  useListChocolateReviews,
  useCreateChocolateReview,
  getListChocolateLogsQueryKey,
  getListChocolateReviewsQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const TEXTURES = ["パリッ", "カリカリ", "ねっとり", "ザクザク", "なめらか"];
const ACID_TYPES = ["ベリー系", "柑橘系", "発酵系", "ほぼなし"];
const BITTER_TYPES = ["ドライ", "コク系", "焦げ感", "ほぼなし"];
const SWEET_TYPES = ["砂糖系", "きび糖系", "はちみつ系", "後残り"];

function SensorySlider({
  label,
  leftLabel,
  rightLabel,
  value,
  onChange,
}: {
  label: string;
  leftLabel: string;
  rightLabel: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-bold text-foreground">{label}</p>
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground w-16 text-right shrink-0">{leftLabel}</span>
        <input
          type="range"
          min={1}
          max={5}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 h-1 appearance-none bg-border rounded-full accent-primary cursor-pointer [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-md"
        />
        <span className="text-xs text-muted-foreground w-16 shrink-0">{rightLabel}</span>
      </div>
    </div>
  );
}

function TagSelector({
  label,
  options,
  selected,
  onChange,
  multiple = false,
}: {
  label: string;
  options: string[];
  selected: string | string[];
  onChange: (v: string | string[]) => void;
  multiple?: boolean;
}) {
  const isSelected = (opt: string) =>
    multiple ? (selected as string[]).includes(opt) : selected === opt;

  const handleClick = (opt: string) => {
    if (multiple) {
      const arr = selected as string[];
      onChange(arr.includes(opt) ? arr.filter((x) => x !== opt) : [...arr, opt]);
    } else {
      onChange(selected === opt ? "" : opt);
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-bold text-foreground">
        {label}
        {multiple && <span className="text-xs font-normal text-muted-foreground ml-1">（複数可）</span>}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => handleClick(opt)}
            className={`px-4 py-1.5 text-sm rounded-full border transition-all ${
              isSelected(opt)
                ? "border-primary bg-primary/10 text-primary font-medium"
                : "border-border bg-background text-muted-foreground hover:border-primary/30"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function SensoryAverageBar({
  label,
  leftLabel,
  rightLabel,
  value,
}: {
  label: string;
  leftLabel: string;
  rightLabel: string;
  value: number;
}) {
  const percent = ((value - 1) / 4) * 100;
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-foreground">{label}</p>
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-muted-foreground w-12 text-right shrink-0">{leftLabel}</span>
        <div className="flex-1 h-1.5 bg-border rounded-full relative">
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full shadow-sm"
            style={{ left: `${percent}%`, transform: `translate(-50%, -50%)` }}
          />
        </div>
        <span className="text-[10px] text-muted-foreground w-12 shrink-0">{rightLabel}</span>
      </div>
    </div>
  );
}

export default function ChocolateDetailPage() {
  const [match, params] = useRoute("/chocolate/:id");
  const id = parseInt(params?.id || "0", 10);

  const { data: chocolate, isLoading, isError } = useGetChocolate(id);
  const { data: reviews } = useListChocolateReviews(id);
  const addLogMutation = useCreateChocolateLog();
  const addReviewMutation = useCreateChocolateReview();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [rating, setRating] = useState(0);
  const [meltSpeed, setMeltSpeed] = useState(3);
  const [sweetnessWeight, setSweetnessWeight] = useState(3);
  const [temperatureChange, setTemperatureChange] = useState(3);
  const [moistureLevel, setMoistureLevel] = useState(3);
  const [textures, setTextures] = useState<string[]>([]);
  const [acidType, setAcidType] = useState("");
  const [bitterType, setBitterType] = useState("");
  const [sweetType, setSweetType] = useState("");
  const [comment, setComment] = useState("");

  const avg = useMemo(() => {
    if (!reviews || reviews.length === 0) return null;
    const sum = (key: "meltSpeed" | "sweetnessWeight" | "temperatureChange" | "moistureLevel" | "rating") =>
      reviews.reduce((a, r) => a + r[key], 0) / reviews.length;
    return {
      rating: sum("rating"),
      meltSpeed: sum("meltSpeed"),
      sweetnessWeight: sum("sweetnessWeight"),
      temperatureChange: sum("temperatureChange"),
      moistureLevel: sum("moistureLevel"),
    };
  }, [reviews]);

  if (isLoading) return <div className="py-20 text-center">読み込み中...</div>;
  if (isError || !chocolate)
    return <div className="py-20 text-center text-destructive">チョコレートが見つかりませんでした</div>;

  const handleAddLog = (type: "eaten" | "wishlist") => {
    addLogMutation.mutate(
      { data: { chocolateId: chocolate.id, type } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListChocolateLogsQueryKey() });
          toast({
            title: type === "eaten" ? "食べた！に追加しました" : "食べたいリストに追加しました",
            description: "マイリストに保存されました。",
          });
        },
      }
    );
  };

  const handleSubmitReview = () => {
    if (rating === 0) {
      toast({ title: "総合評価を選んでください", variant: "destructive" });
      return;
    }
    addReviewMutation.mutate(
      {
        id,
        data: {
          rating,
          meltSpeed,
          sweetnessWeight,
          temperatureChange,
          moistureLevel,
          textures,
          acidType: acidType || null,
          bitterType: bitterType || null,
          sweetType: sweetType || null,
          comment: comment || null,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListChocolateReviewsQueryKey(id) });
          toast({ title: "レビューを投稿しました！" });
          setRating(0);
          setMeltSpeed(3);
          setSweetnessWeight(3);
          setTemperatureChange(3);
          setMoistureLevel(3);
          setTextures([]);
          setAcidType("");
          setBitterType("");
          setSweetType("");
          setComment("");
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
            <SensoryAverageBar label="口溶け速度" leftLabel="ゆっくり" rightLabel="すぐ" value={avg.meltSpeed} />
            <SensoryAverageBar label="甘さの質（重さ）" leftLabel="軽い" rightLabel="重い" value={avg.sweetnessWeight} />
            <SensoryAverageBar label="温度変化による味変" leftLabel="変わらない" rightLabel="大きく変わる" value={avg.temperatureChange} />
            <SensoryAverageBar label="水分量感覚" leftLabel="ドライ" rightLabel="ジューシー" value={avg.moistureLevel} />
          </div>
        ) : (
          <p className="mt-6 text-muted-foreground bg-secondary/10 p-4 rounded-2xl border border-secondary/20">
            まだユーザー評価がありません。最初のレビューを投稿しましょう。
          </p>
        )}
      </section>

      <section className="mb-10">
        <SectionHeader label="YOUR REVIEW" sub="あなたの評価を投稿" />
        <div className="mt-6 bg-card border border-border rounded-2xl p-6 space-y-6">
          <h3 className="font-serif text-xl font-bold">このチョコレートを評価する</h3>

          <div>
            <p className="text-sm font-bold text-foreground mb-2">総合評価</p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} onClick={() => setRating(s)}>
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      s <= rating ? "fill-accent text-accent" : "text-muted hover:text-accent/50"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-6 space-y-5">
            <SensorySlider label="口溶け速度" leftLabel="ゆっくり" rightLabel="すぐ" value={meltSpeed} onChange={setMeltSpeed} />
            <SensorySlider label="甘さの質（重さ）" leftLabel="軽い" rightLabel="重い" value={sweetnessWeight} onChange={setSweetnessWeight} />
            <SensorySlider label="温度変化による味変" leftLabel="変わらない" rightLabel="大きく変わる" value={temperatureChange} onChange={setTemperatureChange} />
            <SensorySlider label="水分量感覚" leftLabel="ドライ" rightLabel="ジューシー" value={moistureLevel} onChange={setMoistureLevel} />
          </div>

          <div className="border-t border-border pt-6 space-y-5">
            <TagSelector label="テクスチャ" options={TEXTURES} selected={textures} onChange={(v) => setTextures(v as string[])} multiple />
            <TagSelector label="酸味のタイプ" options={ACID_TYPES} selected={acidType} onChange={(v) => setAcidType(v as string)} />
            <TagSelector label="苦味の質" options={BITTER_TYPES} selected={bitterType} onChange={(v) => setBitterType(v as string)} />
            <TagSelector label="甘味の種類" options={SWEET_TYPES} selected={sweetType} onChange={(v) => setSweetType(v as string)} />
          </div>

          <div className="border-t border-border pt-6">
            <p className="text-sm font-bold text-foreground mb-2">一言コメント（任意）</p>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="食べたシーン、香り、余韻...なんでも"
              className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none min-h-[100px] resize-y"
            />
          </div>

          <Button
            className="w-full rounded-2xl py-6 text-base font-bold"
            onClick={handleSubmitReview}
            disabled={addReviewMutation.isPending}
          >
            レビューを投稿する →
          </Button>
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
