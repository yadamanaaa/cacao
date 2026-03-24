import { useState } from "react";
import { Star, Trash2, Edit3, MessageSquare } from "lucide-react";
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

export default function CollectionPage() {
  const [activeTab, setActiveTab] = useState<"eaten" | "wishlist">("eaten");
  const { data: logs, isLoading } = useListChocolateLogs({ type: activeTab });
  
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
            activeTab === "eaten" ? "bg-background shadow-md text-primary" : "text-muted-foreground"
          }`}
        >
          食べたチョコ
        </button>
        <button
          onClick={() => setActiveTab("wishlist")}
          className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${
            activeTab === "wishlist" ? "bg-background shadow-md text-primary" : "text-muted-foreground"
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
            <div key={log.id} className="bg-card border border-border p-4 rounded-2xl flex flex-col md:flex-row gap-4 shadow-sm hover:shadow-md transition-all">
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
                      <Link href={`/chocolate/${log.chocolate.chocolateId || log.chocolate.id}`}>
                        <h3 className="font-serif text-xl font-bold hover:text-primary transition-colors">{log.chocolate.name}</h3>
                      </Link>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(log.id)} className="text-muted-foreground hover:text-destructive shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {activeTab === "eaten" && (
                    <div className="mt-3 bg-secondary/10 p-3 rounded-xl border border-secondary/20 flex items-start gap-3">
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
                  )}
                </div>
                
                <div className="mt-4 flex justify-end gap-2">
                  {activeTab === "wishlist" ? (
                    <Button size="sm" onClick={() => handleMove(log.id, "eaten")} className="rounded-lg">
                      食べた！に変更
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" className="rounded-lg">
                      <Edit3 className="w-4 h-4 mr-2" /> メモを編集
                    </Button>
                  )}
                </div>
              </div>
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
