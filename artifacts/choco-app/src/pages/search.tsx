import { useState } from "react";
import { Link } from "wouter";
import { Search as SearchIcon, Filter, X, ArrowRightLeft } from "lucide-react";
import { useListChocolates, useListCategories, useListOrigins } from "@workspace/api-client-react";
import { ChocolateCard } from "@/components/chocolate-card";
import { Button } from "@/components/ui/button";
import { useCompare } from "@/hooks/use-compare-store";
import { cn } from "@/lib/utils";

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string>("");
  const [origin, setOrigin] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);

  const { compareIds, clearCompare } = useCompare();

  const { data: chocolates, isLoading } = useListChocolates({
    q: q || undefined,
    category: category || undefined,
    origin: origin || undefined,
  });

  const { data: categories } = useListCategories();
  const { data: origins } = useListOrigins();

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">探す・比較</h1>
          <p className="text-muted-foreground mt-1">気になるチョコレートを見つけて比較しましょう</p>
        </div>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="チョコレート名やブランドで検索..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
          />
        </div>
        <Button 
          variant={showFilters ? "default" : "outline"} 
          className="h-auto aspect-square rounded-xl md:px-4 md:aspect-auto"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="w-5 h-5 md:mr-2" />
          <span className="hidden md:inline">フィルター</span>
        </Button>
      </div>

      {showFilters && (
        <div className="p-4 bg-muted/30 rounded-2xl border border-border grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-top-2">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">カテゴリー</label>
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-border bg-background outline-none focus:border-primary"
            >
              <option value="">すべて</option>
              {categories?.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">産地</label>
            <select 
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-border bg-background outline-none focus:border-primary"
            >
              <option value="">すべて</option>
              {origins?.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="bg-muted/20 animate-pulse rounded-2xl h-72" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {chocolates?.map(choco => (
            <ChocolateCard key={choco.id} chocolate={choco} />
          ))}
          {chocolates?.length === 0 && (
            <div className="col-span-full py-20 text-center text-muted-foreground">
              見つかりませんでした。別の条件をお試しください。
            </div>
          )}
        </div>
      )}

      {/* Compare Floating Action Bar */}
      <div className={cn(
        "fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 transition-all duration-300",
        compareIds.length > 0 ? "translate-y-0 opacity-100" : "translate-y-20 opacity-0 pointer-events-none"
      )}>
        <div className="bg-foreground text-background px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-sm font-medium">{compareIds.length}件選択中</span>
            <span className="text-xs text-background/70">最大3件まで比較可能</span>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" className="text-background hover:text-white hover:bg-white/20" onClick={clearCompare}>
              クリア
            </Button>
            <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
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
