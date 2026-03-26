import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Search as SearchIcon, ArrowRightLeft } from "lucide-react";
import { useListChocolates, useListOrigins, useListBrands } from "@workspace/api-client-react";
import { ChocolateCard } from "@/components/chocolate-card";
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

const PRICE_RANGES = [
  { label: "すべて", max: undefined },
  { label: "〜¥500", max: 500 },
  { label: "¥500〜¥1,000", min: 500, max: 1000 },
  { label: "¥1,000〜¥2,000", min: 1000, max: 2000 },
  { label: "¥2,000〜", min: 2000, max: undefined },
];

function parsePrice(p: string | null | undefined): number | null {
  if (!p) return null;
  const n = parseInt(p.replace(/[^0-9]/g, ""), 10);
  return isNaN(n) ? null : n;
}

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState<string>("");
  const [origin, setOrigin] = useState<string>("");
  const [cacaoRange, setCacaoRange] = useState(0);
  const [sweetnessFilter, setSweetnessFilter] = useState(0);
  const [priceRange, setPriceRange] = useState(0);

  const { compareIds, clearCompare } = useCompare();

  const cacao = CACAO_RANGES[cacaoRange];
  const { data: chocolates, isLoading } = useListChocolates({
    q: q || undefined,
    origin: origin || undefined,
    brand: brand || undefined,
    minCacao: cacao.min,
    maxCacao: cacao.max,
  });

  const { data: origins } = useListOrigins();
  const { data: brands } = useListBrands();

  const filtered = useMemo(() => {
    if (!chocolates) return [];
    let result = chocolates;

    const sw = SWEETNESS_OPTIONS[sweetnessFilter];
    if (sw.value > 0) {
      if (sw.value <= 2) {
        result = result.filter((c) => c.sweetnessLevel !== null && c.sweetnessLevel !== undefined && c.sweetnessLevel <= 2);
      } else if (sw.value === 3) {
        result = result.filter((c) => c.sweetnessLevel === 3);
      } else {
        result = result.filter((c) => c.sweetnessLevel !== null && c.sweetnessLevel !== undefined && c.sweetnessLevel >= 4);
      }
    }

    const pr = PRICE_RANGES[priceRange];
    if (pr.max !== undefined || (pr as any).min !== undefined) {
      result = result.filter((c) => {
        const price = parsePrice(c.price);
        if (price === null) return false;
        if ((pr as any).min !== undefined && price < (pr as any).min) return false;
        if (pr.max !== undefined && price > pr.max) return false;
        return true;
      });
    }

    return result;
  }, [chocolates, sweetnessFilter, priceRange]);

  return (
    <div className="space-y-8 pb-20">
      <div className="text-center">
        <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground mb-2">Catalog</p>
        <h1 className="font-serif text-3xl font-bold text-foreground">チョコレート図鑑</h1>
      </div>

      <div className="relative">
        <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="名前・ブランド・産地・タグで検索..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full pl-14 pr-4 py-4 rounded-2xl bg-card border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">ブランド</label>
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-border bg-card text-foreground outline-none focus:border-primary text-sm"
          >
            <option value="">すべて</option>
            {brands?.map((b) => (
              <option key={b} value={b}>{b}</option>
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
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">価格帯</label>
          <select
            value={priceRange}
            onChange={(e) => setPriceRange(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-xl border border-border bg-card text-foreground outline-none focus:border-primary text-sm"
          >
            {PRICE_RANGES.map((r, i) => (
              <option key={i} value={i}>{r.label}</option>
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
          {filtered.map((choco) => (
            <ChocolateCard key={choco.id} chocolate={choco} />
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
