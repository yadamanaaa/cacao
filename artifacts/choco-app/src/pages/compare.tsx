import { useLocation } from "wouter";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useCompareChocolates } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { useCompare } from "@/hooks/use-compare-store";

export default function ComparePage() {
  const [_, setLocation] = useLocation();
  const { compareIds } = useCompare();
  
  const compareMutation = useCompareChocolates();

  useEffect(() => {
    if (compareIds.length > 0) {
      compareMutation.mutate({ data: { ids: compareIds } });
    }
  }, [compareIds]);

  if (compareIds.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground mb-4">比較するチョコレートが選択されていません。</p>
        <Button onClick={() => setLocation("/search")}>探しに戻る</Button>
      </div>
    );
  }

  const chocolates = compareMutation.data || [];

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/search")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="font-serif text-3xl font-bold">比較結果</h1>
      </div>

      {compareMutation.isPending ? (
        <div className="py-20 text-center text-muted-foreground">読み込み中...</div>
      ) : (
        <div className="overflow-x-auto pb-8">
          <table className="w-full border-collapse min-w-[600px]">
            <thead>
              <tr>
                <th className="p-4 w-32 bg-muted/20 border-b-2 border-border text-left font-medium text-muted-foreground">項目</th>
                {chocolates.map(c => (
                  <th key={c.id} className="p-4 border-b-2 border-border text-center align-top w-64">
                    <div className="aspect-square bg-muted/30 rounded-xl overflow-hidden mb-3">
                      {c.imageUrl && <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover" />}
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">{c.brand}</p>
                    <h3 className="font-serif font-bold text-lg leading-tight">{c.name}</h3>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y border-border">
              <tr>
                <td className="p-4 font-medium text-muted-foreground bg-muted/5">カテゴリー</td>
                {chocolates.map(c => <td key={c.id} className="p-4 text-center">{c.category}</td>)}
              </tr>
              <tr>
                <td className="p-4 font-medium text-muted-foreground bg-muted/5">産地</td>
                {chocolates.map(c => <td key={c.id} className="p-4 text-center">{c.origin}</td>)}
              </tr>
              <tr>
                <td className="p-4 font-medium text-muted-foreground bg-muted/5">カカオ含有量</td>
                {chocolates.map(c => <td key={c.id} className="p-4 text-center font-bold text-primary">{c.cacaoPercentage}%</td>)}
              </tr>
              <tr>
                <td className="p-4 font-medium text-muted-foreground bg-muted/5">フレーバー</td>
                {chocolates.map(c => (
                  <td key={c.id} className="p-4 text-center">
                    <div className="flex flex-wrap justify-center gap-1">
                      {c.flavorProfile.map(f => (
                        <span key={f} className="text-xs px-2 py-1 bg-secondary/20 rounded-md">{f}</span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-muted-foreground bg-muted/5">ストーリー</td>
                {chocolates.map(c => (
                  <td key={c.id} className="p-4 text-sm text-muted-foreground text-left align-top">
                    {c.brandStory}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
