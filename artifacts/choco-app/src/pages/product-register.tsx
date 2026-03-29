import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Search, AlertTriangle, CheckCircle } from "lucide-react";
import {
  useCheckProductDuplicates,
  getCheckProductDuplicatesQueryKey,
  useListBrands,
  useCreateProduct,
  useCreateBrand,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = ["タブレット", "ボンボン", "トリュフ", "バー", "ドリンク", "その他"];

export default function ProductRegisterPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [step, setStep] = useState<"search" | "form">("search");
  const [searchName, setSearchName] = useState("");
  const [debouncedName, setDebouncedName] = useState("");

  const [name, setName] = useState("");
  const [brandId, setBrandId] = useState<number | "new">("new");
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandCountry, setNewBrandCountry] = useState("");
  const [category, setCategory] = useState("タブレット");
  const [origin, setOrigin] = useState("");
  const [cacaoPercentage, setCacaoPercentage] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");

  const { data: duplicates } = useCheckProductDuplicates(
    { name: debouncedName },
    { query: { queryKey: getCheckProductDuplicatesQueryKey({ name: debouncedName }), enabled: debouncedName.length >= 2 } }
  );
  const { data: brands } = useListBrands();
  const createProductMutation = useCreateProduct();
  const createBrandMutation = useCreateBrand();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedName(searchName), 300);
    return () => clearTimeout(timer);
  }, [searchName]);

  const handleProceedToForm = () => {
    setName(searchName);
    setStep("form");
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast({ title: "商品名を入力してください", variant: "destructive" });
      return;
    }
    if (!category) {
      toast({ title: "カテゴリーを選択してください", variant: "destructive" });
      return;
    }

    let resolvedBrandId: number;

    if (brandId === "new") {
      if (!newBrandName.trim()) {
        toast({ title: "ブランド名を入力してください", variant: "destructive" });
        return;
      }
      try {
        const brand = await createBrandMutation.mutateAsync({
          data: {
            name: newBrandName,
            country: newBrandCountry || undefined,
          },
        });
        resolvedBrandId = brand.id;
      } catch {
        toast({ title: "ブランドの登録に失敗しました", variant: "destructive" });
        return;
      }
    } else {
      resolvedBrandId = brandId;
    }

    createProductMutation.mutate(
      {
        data: {
          brandId: resolvedBrandId,
          name,
          category,
          origin: origin || undefined,
          cacaoPercentage: cacaoPercentage ? Number(cacaoPercentage) : undefined,
          description: description || undefined,
          price: price || undefined,
        },
      },
      {
        onSuccess: (product) => {
          toast({ title: "商品を登録しました！承認まで少しお待ちください。" });
          setLocation(`/product/${product.id}`);
        },
        onError: () => {
          toast({ title: "登録に失敗しました", variant: "destructive" });
        },
      }
    );
  };

  const hasDuplicates = duplicates?.hasDuplicates;

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">商品を登録</h1>
          <p className="text-sm text-muted-foreground">まず商品名で検索して、既存の商品がないか確認しましょう</p>
        </div>
      </div>

      {step === "search" && (
        <div className="space-y-6">
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="登録したい商品名を入力..."
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="w-full pl-14 pr-4 py-4 rounded-2xl bg-card border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-foreground placeholder:text-muted-foreground"
              autoFocus
            />
          </div>

          {hasDuplicates && duplicates.duplicates && (
            <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-yellow-300 mb-3">
                <AlertTriangle className="w-5 h-5" />
                <p className="font-bold text-sm">似た商品が見つかりました</p>
              </div>
              <div className="space-y-2">
                {duplicates.duplicates.map((d: { id: number; name: string; brandName: string }) => (
                  <button
                    key={d.id}
                    onClick={() => setLocation(`/product/${d.id}`)}
                    className="w-full text-left px-4 py-3 bg-card rounded-xl border border-border hover:border-primary/30 transition-colors"
                  >
                    <p className="text-sm font-bold text-foreground">{d.name}</p>
                    <p className="text-xs text-muted-foreground">{d.brandName}</p>
                  </button>
                ))}
              </div>
              <p className="text-xs text-yellow-300/70 mt-3">
                もし上記と異なる商品であれば、そのまま新規登録できます
              </p>
            </div>
          )}

          {searchName.length >= 2 && (
            <div className="flex justify-center">
              <Button
                size="lg"
                className="rounded-2xl px-8"
                onClick={handleProceedToForm}
              >
                {hasDuplicates ? "それでも新しく登録する" : "この名前で登録する"}
              </Button>
            </div>
          )}
        </div>
      )}

      {step === "form" && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
          <div>
            <label className="block text-sm font-bold text-foreground mb-2">商品名</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-foreground mb-2">ブランド</label>
            <select
              value={brandId}
              onChange={(e) => setBrandId(e.target.value === "new" ? "new" : Number(e.target.value))}
              className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background text-foreground outline-none focus:border-primary"
            >
              <option value="new">新しいブランドを登録</option>
              {brands?.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          {brandId === "new" && (
            <div className="pl-4 border-l-2 border-primary/30 space-y-4">
              <div>
                <label className="block text-sm font-bold text-foreground mb-2">ブランド名</label>
                <input
                  type="text"
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-foreground mb-2">国（任意）</label>
                <input
                  type="text"
                  value={newBrandCountry}
                  onChange={(e) => setNewBrandCountry(e.target.value)}
                  placeholder="例: 日本、フランス、ベルギー"
                  className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-foreground mb-2">カテゴリー</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-all ${
                    category === cat
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:border-primary/30"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-foreground mb-2">原産地（任意）</label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="例: ガーナ、エクアドル"
                className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-foreground mb-2">カカオ%（任意）</label>
              <input
                type="number"
                value={cacaoPercentage}
                onChange={(e) => setCacaoPercentage(e.target.value)}
                placeholder="例: 70"
                min={0}
                max={100}
                className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-foreground mb-2">価格帯（任意）</label>
            <input
              type="text"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="例: ¥500〜¥800"
              className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-foreground mb-2">説明（任意）</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="商品の特徴、味わい、おすすめポイントなど"
              className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none min-h-[100px] resize-y"
            />
          </div>

          <div className="bg-yellow-900/10 border border-yellow-700/30 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-yellow-400 mt-0.5 shrink-0" />
            <p className="text-sm text-yellow-300/80">
              登録した商品は管理者の承認後に図鑑に掲載されます
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 rounded-2xl py-6"
              onClick={() => setStep("search")}
            >
              戻る
            </Button>
            <Button
              className="flex-1 rounded-2xl py-6 text-base font-bold"
              onClick={handleSubmit}
              disabled={createProductMutation.isPending || createBrandMutation.isPending}
            >
              商品を登録する
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
