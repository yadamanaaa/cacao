import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Search as SearchIcon, ArrowRightLeft, PlusCircle } from "lucide-react";
import { useListProducts, useListBrands, useListCategories, useListOrigins } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { useCompare } from "@/hooks/use-compare-store";
import { cn } from "@/lib/utils";

const CACAO_RANGES = [
  { label: "すべて", min: undefined, max: undefined },
  { label: "〜30%", min: undefined, max: 30 },
  { label: "30〜50%", min: 30, max: 50 },
  { label: "50〜70%", min: 50, max: 70 },
  { label: "70〜85%", min: 70, max: 85 },
  { label: "85%〜", min: 85, max: undefined },
];

const SWEETNESS_OPTIONS = [
  { label: "すべて", value: 0 },
  { label: "控えめ（1-2）", value: 1 },
  { label: "ほどよい（3）", value: 3 },
  { label: "しっかり甘い（4-5）", value: 4 },
];

const PAIRING_OPTIONS = [
  "コーヒー",
  "紅茶",
  "お茶",
  "ウイスキー",
  "赤ワイン",
  "シャンパン",
  "ミルク",
  "牛乳",
];

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [brandId, setBrandId] = useState<string>("");
  const [category, setCategory] = useState("");
  const [origin, setOrigin] = useState("");
  const [cacaoRange, setCacaoRange] = useState(0);
  const [sweetnessFilter, setSweetnessFilter] = useState(0);
  const [pairingDrink, setPairingDrink] = useState("");

  const { compareIds, clearCompare } = useCompare();

  const cacao = CACAO_RANGES[cacaoRange];
  const { data: products, isLoading } = useListProducts({
    q: q || undefined,
    brandId: brandId ? Number(brandId) : undefined,
    category: category || undefined,
    origin: origin || undefined,
    minCacao: cacao.min,
    maxCacao: cacao.max,
    pairingDrink: pairingDrink || undefined,
  });

  const { data: brands } = useListBrands();
  const { data: categories } = useListCategories();
  const { data: origins } = useListOrigins();

  const filtered = useMemo(() => {
    if (!products) return [];
    let result = [...products];

    const sw = SWEETNESS_OPTIONS[sweetnessFilter];
    if (sw.value > 0) {
      if (sw.value <= 2) {
        result = result.filter((c) => c.sweetnessLevel != null && c.sweetnessLevel <= 2);
      } else if (sw.value === 3) {
        result = result.filter((c) => c.sweetnessLevel === 3);
      } else {
        result = result.filter((c) => c.sweetnessLevel != null && c.sweetnessLevel >= 4);
      }
    }

    return result;
  }, [products, sweetnessFilter]);

  return (
    <div className="space-y-8 pb-20">
      <div className="text-center">
        <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground mb-2">Catalog</p>
        <h1 className="font-serif text-3xl font-bold text-foreground">チョコレート図鑑</h1>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="名前・ブランド・産地・タグで検索..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full pl-14 pr-4 py-4 rounded-2xl bg-card border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <Button asChild className="rounded-2xl py-4 px-5 h-auto">
          <Link href="/product/register">
            <PlusCircle className="w-5 h-5 mr-2" /> 商品を登録
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">ブランド</label>
          <select
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-border bg-card text-foreground outline-none focus:border-primary text-sm"
          >
            <option value="">すべて</option>
            {brands?.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">カテゴリー</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-border bg-card text-foreground outline-none focus:border-primary text-sm"
          >
            <option value="">すべて</option>
            {categories?.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">産地</label>
          <select
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-border bg-card text-foreground outline-none focus:border-primary text-sm"
          >
            <option value="">すべて</option>
            {origins?.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">カカオ含有量</label>
          <select
            value={cacaoRange}
            onChange={(e) => setCacaoRange(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-xl border border-border bg-card text-foreground outline-none focus:border-primary text-sm"
          >
            {CACAO_RANGES.map((r, i) => (
              <option key={i} value={i}>{r.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">甘さ</label>
          <select
            value={sweetnessFilter}
            onChange={(e) => setSweetnessFilter(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-xl border border-border bg-card text-foreground outline-none focus:border-primary text-sm"
          >
            {SWEETNESS_OPTIONS.map((s, i) => (
              <option key={i} value={i}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">合わせる飲み物</label>
          <select
            value={pairingDrink}
            onChange={(e) => setPairingDrink(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-border bg-card text-foreground outline-none focus:border-primary text-sm"
          >
            <option value="">すべて</option>
            {PAIRING_OPTIONS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-muted/20 animate-pulse rounded-2xl h-72" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full py-20 text-center text-muted-foreground">
              見つかりませんでした。別の条件をお試しください。
            </div>
          )}
        </div>
      )}

      <div
        className={cn(
          "fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 transition-all duration-300",
          compareIds.length > 0
            ? "translate-y-0 opacity-100"
            : "translate-y-20 opacity-0 pointer-events-none"
        )}
      >
        <div className="bg-primary text-primary-foreground px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-sm font-medium">{compareIds.length}件選択中</span>
            <span className="text-xs opacity-70">最大3件まで比較可能</span>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="text-primary-foreground hover:bg-primary-foreground/10"
              onClick={clearCompare}
            >
              クリア
            </Button>
            <Button asChild className="bg-background text-foreground hover:bg-background/90">
              <Link href={`/compare?ids=${compareIds.join(",")}`}>
                <ArrowRightLeft className="w-4 h-4 mr-2" /> 比較する
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
