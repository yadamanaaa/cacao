import { useState } from "react";
import { Star } from "lucide-react";
import { useCreateReview, getListProductReviewsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const TEXTURES = ["パリッ", "カリカリ", "ねっとり", "ザクザク", "なめらか"];
const ACID_TYPES = ["ベリー系", "柑橘系", "発酵系", "ほぼなし"];
const FILLINGS = ["ナッツ", "キャラメル", "ヌガー", "クリーム", "フルーツ", "お酒", "コーヒー", "スパイス"];
const PAIRING_DRINKS = ["ブラックコーヒー", "カフェラテ", "紅茶", "ワイン", "シャンパン", "ウィスキー", "ミルク"];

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

interface ReviewFormProps {
  productId: number;
  productName?: string;
  storeId?: string;
  onSuccess?: () => void;
  compact?: boolean;
  disabled?: boolean;
}

export function ReviewForm({ productId, productName, storeId, onSuccess, compact, disabled }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [sweetness, setSweetness] = useState(3);
  const [bitterness, setBitterness] = useState(3);
  const [textures, setTextures] = useState<string[]>([]);
  const [acidType, setAcidType] = useState("");
  const [fillings, setFillings] = useState<string[]>([]);
  const [pairingDrinks, setPairingDrinks] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [reviewedAt, setReviewedAt] = useState(new Date().toISOString().split("T")[0]);

  const createReviewMutation = useCreateReview();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleSubmit = () => {
    if (rating === 0) {
      toast({ title: "総合評価を選んでください", variant: "destructive" });
      return;
    }
    createReviewMutation.mutate(
      {
        id: productId,
        data: {
          rating,
          sweetness,
          bitterness,
          textures,
          acidType: acidType || undefined,
          fillings,
          pairingDrinks,
          comment: comment || undefined,
          storeId: storeId || undefined,
          reviewedAt: new Date(reviewedAt + "T00:00:00").toISOString(),
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListProductReviewsQueryKey(productId) });
          toast({ title: "レビューを投稿しました！" });
          setRating(0);
          setSweetness(3);
          setBitterness(3);
          setTextures([]);
          setAcidType("");
          setFillings([]);
          setPairingDrinks([]);
          setComment("");
          onSuccess?.();
        },
      }
    );
  };

  return (
    <div className={`bg-card border border-border rounded-2xl ${compact ? "p-4" : "p-6"} space-y-6`}>
      {productName && (
        <h3 className="font-serif text-xl font-bold">{productName} を評価</h3>
      )}
      {!productName && (
        <h3 className="font-serif text-xl font-bold">このチョコレートを評価する</h3>
      )}

      <div>
        <p className="text-sm font-bold text-foreground mb-2">
          総合評価
          <span className="text-xs font-normal text-red-400 ml-1">※必須</span>
        </p>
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
        {rating === 0 && (
          <p className="text-xs text-muted-foreground mt-1">★をタップして評価してください</p>
        )}
      </div>

      <div className="border-t border-border pt-6 space-y-5">
        <SensorySlider label="甘さ" leftLabel="控えめ" rightLabel="しっかり" value={sweetness} onChange={setSweetness} />
        <SensorySlider label="苦み" leftLabel="控えめ" rightLabel="しっかり" value={bitterness} onChange={setBitterness} />
      </div>

      <div className="border-t border-border pt-6 space-y-5">
        <TagSelector label="テクスチャ" options={TEXTURES} selected={textures} onChange={(v) => setTextures(v as string[])} multiple />
        <TagSelector label="酸味のタイプ" options={ACID_TYPES} selected={acidType} onChange={(v) => setAcidType(v as string)} />
        <TagSelector label="フィリング" options={FILLINGS} selected={fillings} onChange={(v) => setFillings(v as string[])} multiple />
        <TagSelector label="合わせたいドリンク" options={PAIRING_DRINKS} selected={pairingDrinks} onChange={(v) => setPairingDrinks(v as string[])} multiple />
      </div>

      <div className="border-t border-border pt-6">
        <p className="text-sm font-bold text-foreground mb-2">レビュー日</p>
        <input
          type="date"
          value={reviewedAt}
          onChange={(e) => setReviewedAt(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl bg-card border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-sm"
        />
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
        onClick={handleSubmit}
        disabled={createReviewMutation.isPending || disabled || rating === 0}
      >
        {disabled ? "店舗を登録中..." : rating === 0 ? "★評価を選んでください" : "レビューを投稿する →"}
      </Button>
    </div>
  );
}

export function SensoryAverageBar({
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
