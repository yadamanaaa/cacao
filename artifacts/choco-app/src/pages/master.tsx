import { useState } from "react";
import { ArrowLeft, Plus, Pencil, Trash2, Search, CheckCircle, XCircle, Clock, Package, Building2 } from "lucide-react";
import {
  useAdminListAllProducts,
  useAdminListAllBrands,
  useAdminCreateProduct,
  useAdminUpdateProduct,
  useAdminDeleteProduct,
  useAdminCreateBrand,
  useAdminUpdateBrand,
  useAdminDeleteBrand,
  useUpdateProductStatus,
  useUpdateBrandStatus,
  getAdminListAllProductsQueryKey,
  getAdminListAllBrandsQueryKey,
} from "@workspace/api-client-react";
import type { ProductWithBrand, Brand } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";

type Tab = "products" | "brands" | "addProduct" | "addBrand";

export default function MasterPage() {
  const [tab, setTab] = useState<Tab>("products");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const [searchQ, setSearchQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [editingProduct, setEditingProduct] = useState<ProductWithBrand | null>(null);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);

  const productParams = {
    ...(searchQ ? { q: searchQ } : {}),
    ...(statusFilter ? { status: statusFilter as "pending" | "approved" | "rejected" } : {}),
  };
  const brandParams = {
    ...(searchQ ? { q: searchQ } : {}),
    ...(statusFilter ? { status: statusFilter as "pending" | "approved" | "rejected" } : {}),
  };

  const { data: allProducts } = useAdminListAllProducts(
    Object.keys(productParams).length > 0 ? productParams : undefined
  );
  const { data: allBrands } = useAdminListAllBrands(
    Object.keys(brandParams).length > 0 ? brandParams : undefined
  );

  const updateProductStatus = useUpdateProductStatus();
  const updateBrandStatus = useUpdateBrandStatus();
  const deleteProduct = useAdminDeleteProduct();
  const deleteBrand = useAdminDeleteBrand();
  const createProduct = useAdminCreateProduct();
  const updateProduct = useAdminUpdateProduct();
  const createBrand = useAdminCreateBrand();
  const updateBrand = useAdminUpdateBrand();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: getAdminListAllProductsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getAdminListAllBrandsQueryKey() });
  };

  const handleStatusChange = (type: "product" | "brand", id: number, status: "approved" | "rejected" | "pending") => {
    if (type === "product") {
      updateProductStatus.mutate(
        { id, data: { status } },
        { onSuccess: () => { invalidateAll(); toast({ title: `商品のステータスを「${statusLabel(status)}」に変更しました` }); } }
      );
    } else {
      updateBrandStatus.mutate(
        { id, data: { status } },
        { onSuccess: () => { invalidateAll(); toast({ title: `ブランドのステータスを「${statusLabel(status)}」に変更しました` }); } }
      );
    }
  };

  const handleDeleteProduct = (id: number, name: string) => {
    if (!confirm(`「${name}」を削除しますか？関連するレビューもすべて削除されます。`)) return;
    deleteProduct.mutate(
      { id },
      { onSuccess: () => { invalidateAll(); toast({ title: "商品を削除しました" }); } }
    );
  };

  const handleDeleteBrand = (id: number, name: string) => {
    deleteBrand.mutate(
      { id },
      {
        onSuccess: () => { invalidateAll(); toast({ title: "ブランドを削除しました" }); },
        onError: (err: unknown) => {
          const msg = err instanceof Error ? err.message : "削除に失敗しました";
          toast({ title: msg, variant: "destructive" });
        },
      }
    );
  };

  const statusLabel = (s: string) => {
    if (s === "approved") return "承認済み";
    if (s === "rejected") return "却下";
    return "保留中";
  };

  const statusBadge = (s: string) => {
    const colors = {
      approved: "bg-green-800/60 text-green-300",
      rejected: "bg-red-800/60 text-red-300",
      pending: "bg-yellow-800/60 text-yellow-300",
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${colors[s as keyof typeof colors] || colors.pending}`}>
        {statusLabel(s)}
      </span>
    );
  };

  const tabs: { key: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
    { key: "products", label: "商品一覧", icon: <Package className="w-4 h-4" />, count: allProducts?.length },
    { key: "brands", label: "ブランド一覧", icon: <Building2 className="w-4 h-4" />, count: allBrands?.length },
    { key: "addProduct", label: "商品追加", icon: <Plus className="w-4 h-4" /> },
    { key: "addBrand", label: "ブランド追加", icon: <Plus className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/admin")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">マスター管理</h1>
          <p className="text-sm text-muted-foreground">商品・ブランドの追加・編集・削除</p>
        </div>
      </div>

      <div className="flex p-1 bg-muted/50 rounded-2xl overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => { setTab(t.key); setEditingProduct(null); setEditingBrand(null); }}
            className={`flex-1 py-3 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center justify-center gap-1.5 ${
              tab === t.key ? "bg-card shadow-md text-primary" : "text-muted-foreground"
            }`}
          >
            {t.icon}
            {t.label}
            {t.count !== undefined && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-primary/20 text-primary">
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {(tab === "products" || tab === "brands") && (
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="検索..."
              className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="">全ステータス</option>
            <option value="approved">承認済み</option>
            <option value="pending">保留中</option>
            <option value="rejected">却下</option>
          </select>
        </div>
      )}

      {tab === "products" && !editingProduct && (
        <ProductList
          products={allProducts ?? []}
          onEdit={setEditingProduct}
          onDelete={handleDeleteProduct}
          onStatusChange={(id, status) => handleStatusChange("product", id, status)}
          statusBadge={statusBadge}
        />
      )}

      {tab === "products" && editingProduct && (
        <ProductForm
          product={editingProduct}
          brands={allBrands ?? []}
          onSubmit={(data) => {
            updateProduct.mutate(
              { id: editingProduct.id, data },
              {
                onSuccess: () => {
                  invalidateAll();
                  setEditingProduct(null);
                  toast({ title: "商品を更新しました" });
                },
              }
            );
          }}
          onCancel={() => setEditingProduct(null)}
          submitLabel="更新"
        />
      )}

      {tab === "brands" && !editingBrand && (
        <BrandList
          brands={allBrands ?? []}
          productCounts={getProductCounts(allProducts ?? [])}
          onEdit={setEditingBrand}
          onDelete={handleDeleteBrand}
          onStatusChange={(id, status) => handleStatusChange("brand", id, status)}
          statusBadge={statusBadge}
        />
      )}

      {tab === "brands" && editingBrand && (
        <BrandForm
          brand={editingBrand}
          onSubmit={(data) => {
            updateBrand.mutate(
              { id: editingBrand.id, data },
              {
                onSuccess: () => {
                  invalidateAll();
                  setEditingBrand(null);
                  toast({ title: "ブランドを更新しました" });
                },
              }
            );
          }}
          onCancel={() => setEditingBrand(null)}
          submitLabel="更新"
        />
      )}

      {tab === "addProduct" && (
        <ProductForm
          brands={allBrands ?? []}
          onSubmit={(data) => {
            createProduct.mutate(
              { data: { ...data, status: "approved" } },
              {
                onSuccess: () => {
                  invalidateAll();
                  setTab("products");
                  toast({ title: "商品を追加しました" });
                },
              }
            );
          }}
          onCancel={() => setTab("products")}
          submitLabel="追加"
        />
      )}

      {tab === "addBrand" && (
        <BrandForm
          onSubmit={(data) => {
            createBrand.mutate(
              { data: { ...data, status: "approved" } },
              {
                onSuccess: () => {
                  invalidateAll();
                  setTab("brands");
                  toast({ title: "ブランドを追加しました" });
                },
              }
            );
          }}
          onCancel={() => setTab("brands")}
          submitLabel="追加"
        />
      )}
    </div>
  );
}

function getProductCounts(products: ProductWithBrand[]) {
  const counts: Record<number, number> = {};
  for (const p of products) {
    counts[p.brandId] = (counts[p.brandId] || 0) + 1;
  }
  return counts;
}

function ProductList({
  products,
  onEdit,
  onDelete,
  onStatusChange,
  statusBadge,
}: {
  products: ProductWithBrand[];
  onEdit: (p: ProductWithBrand) => void;
  onDelete: (id: number, name: string) => void;
  onStatusChange: (id: number, status: "approved" | "rejected" | "pending") => void;
  statusBadge: (s: string) => React.ReactNode;
}) {
  if (products.length === 0) {
    return <p className="text-center text-muted-foreground py-10">商品が見つかりません</p>;
  }

  return (
    <div className="space-y-3">
      {products.map((p) => (
        <div key={p.id} className="bg-card border border-border p-4 rounded-2xl">
          <div className="flex justify-between items-start gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-foreground text-sm truncate">{p.name}</h3>
                {statusBadge(p.status)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {p.brandName} | {p.category}
                {p.cacaoPercentage ? ` | ${p.cacaoPercentage}%` : ""}
                {p.price ? ` | ${p.price}` : ""}
                {p.shape ? ` | ${p.shape}` : ""}
              </p>
              <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                ID: {p.id} | Source: {p.source}
              </p>
            </div>
            <div className="flex gap-1.5 flex-shrink-0">
              {p.status !== "approved" && (
                <Button size="sm" className="bg-green-700 hover:bg-green-600 h-8 px-2 text-xs" onClick={() => onStatusChange(p.id, "approved")}>
                  <CheckCircle className="w-3.5 h-3.5" />
                </Button>
              )}
              {p.status !== "pending" && (
                <Button size="sm" variant="outline" className="h-8 px-2 text-xs" onClick={() => onStatusChange(p.id, "pending")}>
                  <Clock className="w-3.5 h-3.5" />
                </Button>
              )}
              {p.status !== "rejected" && (
                <Button size="sm" variant="outline" className="h-8 px-2 text-xs text-red-400" onClick={() => onStatusChange(p.id, "rejected")}>
                  <XCircle className="w-3.5 h-3.5" />
                </Button>
              )}
              <Button size="sm" variant="outline" className="h-8 px-2 text-xs" onClick={() => onEdit(p)}>
                <Pencil className="w-3.5 h-3.5" />
              </Button>
              <Button size="sm" variant="destructive" className="h-8 px-2 text-xs" onClick={() => onDelete(p.id, p.name)}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function BrandList({
  brands,
  productCounts,
  onEdit,
  onDelete,
  onStatusChange,
  statusBadge,
}: {
  brands: Brand[];
  productCounts: Record<number, number>;
  onEdit: (b: Brand) => void;
  onDelete: (id: number, name: string) => void;
  onStatusChange: (id: number, status: "approved" | "rejected" | "pending") => void;
  statusBadge: (s: string) => React.ReactNode;
}) {
  if (brands.length === 0) {
    return <p className="text-center text-muted-foreground py-10">ブランドが見つかりません</p>;
  }

  return (
    <div className="space-y-3">
      {brands.map((b) => (
        <div key={b.id} className="bg-card border border-border p-4 rounded-2xl">
          <div className="flex justify-between items-start gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-foreground text-sm">{b.name}</h3>
                {statusBadge(b.status)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {b.country || "国未設定"}
                {b.nameKana ? ` | ${b.nameKana}` : ""}
                {" | "}商品数: {productCounts[b.id] ?? 0}
              </p>
              <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                ID: {b.id} | Source: {b.source}
              </p>
              {b.description && (
                <p className="text-xs text-foreground/60 mt-1 line-clamp-2">{b.description}</p>
              )}
            </div>
            <div className="flex gap-1.5 flex-shrink-0">
              {b.status !== "approved" && (
                <Button size="sm" className="bg-green-700 hover:bg-green-600 h-8 px-2 text-xs" onClick={() => onStatusChange(b.id, "approved")}>
                  <CheckCircle className="w-3.5 h-3.5" />
                </Button>
              )}
              {b.status !== "pending" && (
                <Button size="sm" variant="outline" className="h-8 px-2 text-xs" onClick={() => onStatusChange(b.id, "pending")}>
                  <Clock className="w-3.5 h-3.5" />
                </Button>
              )}
              <Button size="sm" variant="outline" className="h-8 px-2 text-xs" onClick={() => onEdit(b)}>
                <Pencil className="w-3.5 h-3.5" />
              </Button>
              <Button size="sm" variant="destructive" className="h-8 px-2 text-xs" onClick={() => onDelete(b.id, b.name)}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProductForm({
  product,
  brands,
  onSubmit,
  onCancel,
  submitLabel,
}: {
  product?: ProductWithBrand;
  brands: Brand[];
  onSubmit: (data: Record<string, unknown>) => void;
  onCancel: () => void;
  submitLabel: string;
}) {
  const [form, setForm] = useState({
    brandId: product?.brandId?.toString() ?? "",
    name: product?.name ?? "",
    category: product?.category ?? "",
    cacaoPercentage: product?.cacaoPercentage?.toString() ?? "",
    price: product?.price ?? "",
    shape: product?.shape ?? "",
    description: product?.description ?? "",
    origin: product?.origin ?? "",
    ingredients: product?.ingredients ?? "",
    salesChannel: product?.salesChannel ?? "",
    method: product?.method ?? "",
    imageUrl: product?.imageUrl ?? "",
    sweetnessLevel: product?.sweetnessLevel?.toString() ?? "",
    bitternessLevel: product?.bitternessLevel?.toString() ?? "",
    flavorProfile: product?.flavorProfile?.join(", ") ?? "",
    moodTags: product?.moodTags?.join(", ") ?? "",
    sceneTags: product?.sceneTags?.join(", ") ?? "",
    pairingTags: product?.pairingTags?.join(", ") ?? "",
    certifications: product?.certifications?.join(", ") ?? "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: Record<string, unknown> = {
      brandId: parseInt(form.brandId, 10),
      name: form.name,
      category: form.category,
    };
    if (form.cacaoPercentage) data.cacaoPercentage = parseFloat(form.cacaoPercentage);
    if (form.price) data.price = form.price;
    if (form.shape) data.shape = form.shape;
    if (form.description) data.description = form.description;
    if (form.origin) data.origin = form.origin;
    if (form.ingredients) data.ingredients = form.ingredients;
    if (form.salesChannel) data.salesChannel = form.salesChannel;
    if (form.method) data.method = form.method;
    if (form.imageUrl) data.imageUrl = form.imageUrl;
    if (form.sweetnessLevel) data.sweetnessLevel = parseInt(form.sweetnessLevel, 10);
    if (form.bitternessLevel) data.bitternessLevel = parseInt(form.bitternessLevel, 10);
    if (form.flavorProfile) data.flavorProfile = form.flavorProfile.split(",").map((s) => s.trim()).filter(Boolean);
    if (form.moodTags) data.moodTags = form.moodTags.split(",").map((s) => s.trim()).filter(Boolean);
    if (form.sceneTags) data.sceneTags = form.sceneTags.split(",").map((s) => s.trim()).filter(Boolean);
    if (form.pairingTags) data.pairingTags = form.pairingTags.split(",").map((s) => s.trim()).filter(Boolean);
    if (form.certifications) data.certifications = form.certifications.split(",").map((s) => s.trim()).filter(Boolean);
    onSubmit(data);
  };

  const inputClass = "w-full px-3 py-2.5 bg-card border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50";
  const labelClass = "text-xs font-bold text-muted-foreground mb-1 block";

  const approvedBrands = brands.filter((b) => b.status === "approved");

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="font-serif text-lg font-bold text-foreground">
        {product ? `商品を編集: ${product.name}` : "新しい商品を追加"}
      </h2>

      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className={labelClass}>ブランド *</label>
          <select required value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })} className={inputClass}>
            <option value="">選択してください</option>
            {approvedBrands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>商品名 *</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>カテゴリー *</label>
            <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
              <option value="">選択</option>
              <option value="ミルクチョコレート">ミルクチョコレート</option>
              <option value="ダークチョコレート">ダークチョコレート</option>
              <option value="ホワイトチョコレート">ホワイトチョコレート</option>
              <option value="ルビーチョコレート">ルビーチョコレート</option>
              <option value="抹茶チョコレート">抹茶チョコレート</option>
              <option value="フレーバーチョコレート">フレーバーチョコレート</option>
              <option value="ボンボンショコラ">ボンボンショコラ</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>カカオ%</label>
            <input type="number" step="0.1" min="0" max="100" value={form.cacaoPercentage} onChange={(e) => setForm({ ...form, cacaoPercentage: e.target.value })} className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>価格</label>
            <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="¥1,500" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>形状</label>
            <input value={form.shape} onChange={(e) => setForm({ ...form, shape: e.target.value })} placeholder="バー, プラリネ等" className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>説明</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={inputClass} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>原産地</label>
            <input value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>販売チャネル</label>
            <input value={form.salesChannel} onChange={(e) => setForm({ ...form, salesChannel: e.target.value })} className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>原材料</label>
          <textarea value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} rows={2} className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>製法</label>
          <input value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>画像URL</label>
          <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className={inputClass} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>甘さレベル (1-5)</label>
            <input type="number" min="1" max="5" value={form.sweetnessLevel} onChange={(e) => setForm({ ...form, sweetnessLevel: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>苦さレベル (1-5)</label>
            <input type="number" min="1" max="5" value={form.bitternessLevel} onChange={(e) => setForm({ ...form, bitternessLevel: e.target.value })} className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>フレーバー (カンマ区切り)</label>
          <input value={form.flavorProfile} onChange={(e) => setForm({ ...form, flavorProfile: e.target.value })} placeholder="ナッツ, フルーティー, ビター" className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>ムードタグ (カンマ区切り)</label>
          <input value={form.moodTags} onChange={(e) => setForm({ ...form, moodTags: e.target.value })} placeholder="贅沢, リラックス" className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>シーンタグ (カンマ区切り)</label>
          <input value={form.sceneTags} onChange={(e) => setForm({ ...form, sceneTags: e.target.value })} placeholder="ギフト, 自分用" className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>ペアリングタグ (カンマ区切り)</label>
          <input value={form.pairingTags} onChange={(e) => setForm({ ...form, pairingTags: e.target.value })} placeholder="コーヒー, ワイン" className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>認証 (カンマ区切り)</label>
          <input value={form.certifications} onChange={(e) => setForm({ ...form, certifications: e.target.value })} placeholder="フェアトレード, オーガニック" className={inputClass} />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90">
          {submitLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          キャンセル
        </Button>
      </div>
    </form>
  );
}

function BrandForm({
  brand,
  onSubmit,
  onCancel,
  submitLabel,
}: {
  brand?: Brand;
  onSubmit: (data: Record<string, unknown>) => void;
  onCancel: () => void;
  submitLabel: string;
}) {
  const [form, setForm] = useState({
    name: brand?.name ?? "",
    nameKana: brand?.nameKana ?? "",
    country: brand?.country ?? "",
    description: brand?.description ?? "",
    logoUrl: brand?.logoUrl ?? "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: Record<string, unknown> = { name: form.name };
    if (form.nameKana) data.nameKana = form.nameKana;
    if (form.country) data.country = form.country;
    if (form.description) data.description = form.description;
    if (form.logoUrl) data.logoUrl = form.logoUrl;
    onSubmit(data);
  };

  const inputClass = "w-full px-3 py-2.5 bg-card border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50";
  const labelClass = "text-xs font-bold text-muted-foreground mb-1 block";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="font-serif text-lg font-bold text-foreground">
        {brand ? `ブランドを編集: ${brand.name}` : "新しいブランドを追加"}
      </h2>

      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className={labelClass}>ブランド名 *</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>ブランド名（カナ）</label>
          <input value={form.nameKana} onChange={(e) => setForm({ ...form, nameKana: e.target.value })} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>国</label>
          <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="日本, イタリア等" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>説明</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>ロゴURL</label>
          <input value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} className={inputClass} />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90">
          {submitLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          キャンセル
        </Button>
      </div>
    </form>
  );
}
