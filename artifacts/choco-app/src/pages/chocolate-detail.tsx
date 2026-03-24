import { useRoute } from "wouter";
import { ArrowLeft, Heart, Plus, MapPin, Percent, Info } from "lucide-react";
import { useGetChocolate, useCreateChocolateLog, getListChocolateLogsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function ChocolateDetailPage() {
  const [match, params] = useRoute("/chocolate/:id");
  const id = parseInt(params?.id || "0", 10);
  
  const { data: chocolate, isLoading, isError } = useGetChocolate(id);
  const addLogMutation = useCreateChocolateLog();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  if (isLoading) return <div className="py-20 text-center">読み込み中...</div>;
  if (isError || !chocolate) return <div className="py-20 text-center text-destructive">チョコレートが見つかりませんでした</div>;

  const handleAddLog = (type: "eaten" | "wishlist") => {
    addLogMutation.mutate(
      { data: { chocolateId: chocolate.id, type } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListChocolateLogsQueryKey() });
          toast({
            title: "追加しました",
            description: `${type === 'eaten' ? '食べたリスト' : '食べたいリスト'}に保存しました。`,
          });
        }
      }
    );
  };

  return (
    <div className="space-y-8 pb-10">
      <Button variant="ghost" onClick={() => window.history.back()} className="mb-2">
        <ArrowLeft className="w-4 h-4 mr-2" /> 戻る
      </Button>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <div className="space-y-6">
          <div className="aspect-[4/3] md:aspect-square bg-muted/20 rounded-3xl overflow-hidden">
            {chocolate.imageUrl ? (
              <img src={chocolate.imageUrl} alt={chocolate.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl">🍫</div>
            )}
          </div>
          
          <div className="flex gap-3">
            <Button 
              className="flex-1 rounded-2xl py-6" 
              variant="default"
              onClick={() => handleAddLog("eaten")}
              disabled={addLogMutation.isPending}
            >
              <CheckCircle className="w-5 h-5 mr-2" /> 食べた！
            </Button>
            <Button 
              className="flex-1 rounded-2xl py-6 border-2 border-primary text-primary hover:bg-primary/5" 
              variant="outline"
              onClick={() => handleAddLog("wishlist")}
              disabled={addLogMutation.isPending}
            >
              <Heart className="w-5 h-5 mr-2" /> 食べたい
            </Button>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <p className="text-primary font-medium tracking-widest uppercase mb-2">{chocolate.brand}</p>
            <h1 className="font-serif text-4xl font-bold leading-tight mb-4">{chocolate.name}</h1>
            <div className="flex flex-wrap gap-4 text-sm font-medium text-muted-foreground border-y border-border py-4">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-secondary/30 rounded-lg"><MapPin className="w-4 h-4 text-secondary-foreground" /></span>
                {chocolate.origin}
              </div>
              <div className="flex items-center gap-2">
                <span className="p-2 bg-secondary/30 rounded-lg"><Percent className="w-4 h-4 text-secondary-foreground" /></span>
                {chocolate.cacaoPercentage}%
              </div>
              <div className="flex items-center gap-2">
                <span className="p-2 bg-secondary/30 rounded-lg"><Info className="w-4 h-4 text-secondary-foreground" /></span>
                {chocolate.category}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-serif text-xl font-bold">フレーバープロファイル</h3>
            <div className="flex flex-wrap gap-2">
              {chocolate.flavorProfile.map(flavor => (
                <span key={flavor} className="px-4 py-2 bg-accent/10 text-accent-foreground font-medium rounded-xl border border-accent/20">
                  {flavor}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-serif text-xl font-bold">詳細</h3>
            <p className="text-muted-foreground leading-relaxed">
              {chocolate.description}
            </p>
          </div>

          <div className="bg-secondary/10 p-6 rounded-2xl border border-secondary/20">
            <h3 className="font-serif text-lg font-bold mb-3 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" /> ブランドストーリー
            </h3>
            <p className="text-sm text-foreground/80 leading-relaxed italic">
              "{chocolate.brandStory}"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Quick inline icons missing from above
function CheckCircle({ className }: { className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" className={className}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
}
function BookOpen({ className }: { className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
}
