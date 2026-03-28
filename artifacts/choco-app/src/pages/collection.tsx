import { useState } from "react";
import { Star, Trash2, Edit3, MessageSquare, MapPin, Store, PenLine, X } from "lucide-react";
import { Link } from "wouter";
import { 
  useListChocolateLogs, 
  useDeleteChocolateLog,
  useUpdateChocolateLog,
  getListChocolateLogsQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { ReviewForm } from "@/components/review-form";

const SWEETNESS_LABELS: Record<number, string> = {
  1: "控えめ",
  2: "やや控えめ",
  3: "ほどよい",
  4: "甘め",
  5: "しっかり甘い",
};

export default function CollectionPage() {
  const [activeTab, setActiveTab] = useState<"eaten" | "wishlist">("eaten");
  const { data: logs, isLoading } = useListChocolateLogs({ type: activeTab });
  const [editingPurchasePlace, setEditingPurchasePlace] = useState<number | null>(null);
  const [purchasePlaceInput, setPurchasePlaceInput] = useState("");
  const [reviewingLogId, setReviewingLogId] = useState<number | null>(null);
  
  const deleteMutation = useDeleteChocolateLog();
  const updateMutation = useUpdateChocolateLog();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = (id: number) => {
    if (!confirm("本当に削除しますか？")) return;
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListChocolateLogsQueryKey() });
        toast({ title: "削除しました" });
      }
    });
  };

  const handleMove = (id: number, toType: "eaten" | "wishlist") => {
    updateMutation.mutate({ id, data: { type: toType } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListChocolateLogsQueryKey() });
        toast({ title: "移動しました" });
      }
    });
  };

  const handleSavePurchasePlace = (id: number) => {
    updateMutation.mutate({ id, data: { purchasePlace: purchasePlaceInput || null } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListChocolateLogsQueryKey() });
        toast({ title: "購入場所を保存しました" });
        setEditingPurchasePlace(null);
        setPurchasePlaceInput("");
      }
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">マイコレクション</h1>
        <p className="text-muted-foreground mt-1">あなたのチョコレート体験を記録しましょう</p>
      </div>

      <div className="flex p-1 bg-muted/50 rounded-2xl max-w-md">
        <button
          onClick={() => setActiveTab("eaten")}
          className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${
            activeTab === "eaten" ? "bg-card shadow-md text-primary" : "text-muted-foreground"
          }`}
        >
          食べたチョコ
        </button>
        <button
          onClick={() => setActiveTab("wishlist")}
          className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${
            activeTab === "wishlist" ? "bg-card shadow-md text-primary" : "text-muted-foreground"
          }`}
        >
          食べたいリスト
        </button>
      </div>

      {isLoading ? (
        <div className="py-20 text-center text-muted-foreground">読み込み中...</div>
      ) : logs && logs.length > 0 ? (
        <div className="grid gap-4">
          {logs.map(log => (
            <div key={log.id}>
              <div className="bg-card border border-border p-4 rounded-2xl flex flex-col md:flex-row gap-4 shadow-sm hover:shadow-md transition-all">
                <div className="w-full md:w-32 aspect-[4/3] md:aspect-square bg-muted/30 rounded-xl overflow-hidden shrink-0">
                  {log.chocolate.imageUrl && (
                    <img src={log.chocolate.imageUrl} alt={log.chocolate.name} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">{log.chocolate.brand}</p>
                        <Link href={`/chocolate/${log.chocolate.id}`}>
                          <h3 className="font-serif text-xl font-bold hover:text-primary transition-colors">{log.chocolate.name}</h3>
                        </Link>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(log.id)} className="text-muted-foreground hover:text-destructive shrink-0">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                      {log.chocolate.price && (
                        <span className="px-2 py-1 bg-primary/10 text-primary rounded-md font-medium">{log.chocolate.price}</span>
                      )}
                      {log.chocolate.sweetnessLevel && (
                        <span className="px-2 py-1 bg-secondary rounded-md">甘さ: {SWEETNESS_LABELS[log.chocolate.sweetnessLevel] || log.chocolate.sweetnessLevel}</span>
                      )}
                      <span className="px-2 py-1 bg-secondary rounded-md flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {log.chocolate.origin}
                      </span>
                      <span className="px-2 py-1 bg-secondary rounded-md">カカオ{log.chocolate.cacaoPercentage}%</span>
                    </div>
                    
                    {activeTab === "eaten" && (
                      <div className="mt-3 space-y-2">
                        <div className="bg-secondary/30 p-3 rounded-xl border border-border flex items-start gap-3">
                          <MessageSquare className="w-5 h-5 text-primary/60 mt-0.5 shrink-0" />
                          <div className="flex-1">
                            <div className="flex text-accent mb-1">
                              {[1,2,3,4,5].map(star => (
                                <Star key={star} className={`w-4 h-4 ${star <= (log.rating || 0) ? "fill-current" : "text-muted"}`} />
                              ))}
                            </div>
                            <p className="text-sm text-foreground/80">{log.note || "メモはありません"}</p>
                          </div>
                        </div>

                        <div className="bg-secondary/30 p-3 rounded-xl border border-border flex items-start gap-3">
                          <Store className="w-5 h-5 text-primary/60 mt-0.5 shrink-0" />
                          <div className="flex-1">
                            {editingPurchasePlace === log.id ? (
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={purchasePlaceInput}
                                  onChange={(e) => setPurchasePlaceInput(e.target.value)}
                                  placeholder="例: コンビニ、百貨店、EC..."
                                  className="flex-1 px-3 py-1.5 rounded-lg bg-card border border-border text-sm outline-none focus:border-primary"
                                />
                                <Button size="sm" onClick={() => handleSavePurchasePlace(log.id)} className="rounded-lg text-xs">
                                  保存
                                </Button>
                                <Button size="sm" variant="ghost" onClick={() => setEditingPurchasePlace(null)} className="rounded-lg text-xs">
                                  取消
                                </Button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between">
                                <p className="text-sm text-foreground/80">
                                  {log.purchasePlace || "購入場所を記録"}
                                </p>
                                <button
                                  onClick={() => {
                                    setEditingPurchasePlace(log.id);
                                    setPurchasePlaceInput(log.purchasePlace || "");
                                  }}
                                  className="text-xs text-primary hover:underline"
                                >
                                  {log.purchasePlace ? "変更" : "追加"}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {(log as any).shopName && (
                          <div className="bg-secondary/30 p-3 rounded-xl border border-border flex items-start gap-3">
                            <MapPin className="w-5 h-5 text-primary/60 mt-0.5 shrink-0" />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-foreground/80">{(log as any).shopName}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-4 flex justify-end gap-2">
                    {activeTab === "wishlist" ? (
                      <>
                        <span className="text-xs text-muted-foreground mr-auto flex items-center gap-1">
                          {log.chocolate.salesChannel && (
                            <>
                              <Store className="w-3.5 h-3.5" />
                              {log.chocolate.salesChannel}
                            </>
                          )}
                        </span>
                        <Button size="sm" onClick={() => handleMove(log.id, "eaten")} className="rounded-lg">
                          食べた！に変更
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          variant={reviewingLogId === log.id ? "default" : "outline"}
                          className="rounded-lg"
                          onClick={() => setReviewingLogId(reviewingLogId === log.id ? null : log.id)}
                        >
                          <PenLine className="w-4 h-4 mr-2" />
                          {reviewingLogId === log.id ? "閉じる" : "評価する"}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {activeTab === "eaten" && reviewingLogId === log.id && (
                <div className="mt-2 relative">
                  <button
                    onClick={() => setReviewingLogId(null)}
                    className="absolute top-4 right-4 z-10 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <ReviewForm
                    chocolateId={log.chocolate.id}
                    logId={log.id}
                    chocolateName={log.chocolate.name}
                    compact
                    onSuccess={() => setReviewingLogId(null)}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center bg-muted/20 rounded-3xl border border-dashed border-border">
          <p className="text-muted-foreground mb-4">まだ記録がありません。</p>
          <Button asChild>
            <Link href="/search">チョコレートを探す</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
