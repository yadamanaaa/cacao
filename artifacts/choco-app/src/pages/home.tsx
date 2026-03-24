import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChocolateCard } from "@/components/chocolate-card";
import { useGetRecommendations } from "@workspace/api-client-react";

const MOODS = ["リラックスしたい", "元気を出したい", "集中したい", "ご褒美", "ロマンティック", "甘いものが食べたい"];
const SCENES = ["仕事中", "デート", "お土産", "パーティー", "一人の時間", "読書タイム"];

export default function Home() {
  const [activeTab, setActiveTab] = useState<"mood" | "scene">("mood");
  const [selection, setSelection] = useState<string | null>(null);
  const [freeText, setFreeText] = useState("");

  const recommendMutation = useGetRecommendations();

  const handleRecommend = (value: string, type: "mood" | "scene") => {
    setSelection(value);
    recommendMutation.mutate({
      data: {
        mood: type === "mood" ? value : undefined,
        scene: type === "scene" ? value : undefined,
      }
    });
  };

  const handleFreeTextRecommend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!freeText.trim()) return;
    setSelection(`"${freeText}" の気分`);
    recommendMutation.mutate({
      data: { freeText }
    });
  };

  const reset = () => {
    setSelection(null);
    setFreeText("");
    recommendMutation.reset();
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden shadow-2xl bg-primary">
        <div className="absolute inset-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-chocolate.png`} 
            alt="Delicious poured chocolate" 
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/90 to-transparent" />
        </div>
        <div className="relative z-10 px-6 py-16 md:py-24 text-center text-primary-foreground">
          <Sparkles className="w-10 h-10 mx-auto mb-4 text-accent" />
          <h1 className="font-serif text-3xl md:text-5xl font-bold mb-4 leading-tight">
            今のあなたに、<br/>最高のひと粒を。
          </h1>
          <p className="text-lg md:text-xl text-primary-foreground/90 max-w-xl mx-auto font-medium">
            気分やシーンに合わせて、今のあなたにぴったりのチョコレートをご提案します。
          </p>
        </div>
      </section>

      <AnimatePresence mode="wait">
        {!selection ? (
          <motion.section 
            key="selection"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-3xl mx-auto space-y-8"
          >
            <div className="flex justify-center p-1 bg-muted/50 rounded-2xl mx-auto max-w-sm">
              <button
                onClick={() => setActiveTab("mood")}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${
                  activeTab === "mood" ? "bg-background shadow-md text-primary" : "text-muted-foreground"
                }`}
              >
                今の気分は？
              </button>
              <button
                onClick={() => setActiveTab("scene")}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${
                  activeTab === "scene" ? "bg-background shadow-md text-primary" : "text-muted-foreground"
                }`}
              >
                シーンから選ぶ
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
              {(activeTab === "mood" ? MOODS : SCENES).map((item) => (
                <Button
                  key={item}
                  variant="mood"
                  size="lg"
                  className="h-auto py-6 flex flex-col gap-2"
                  onClick={() => handleRecommend(item, activeTab)}
                >
                  <span className="text-2xl">{activeTab === "mood" ? "✨" : "📍"}</span>
                  <span>{item}</span>
                </Button>
              ))}
            </div>

            <div className="pt-8 border-t border-border">
              <h3 className="font-serif text-lg font-bold text-center mb-4">自由にリクエストする</h3>
              <form onSubmit={handleFreeTextRecommend} className="flex gap-2 max-w-lg mx-auto">
                <input
                  type="text"
                  placeholder="例：ナッツが入ったビターチョコ..."
                  value={freeText}
                  onChange={(e) => setFreeText(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                />
                <Button type="submit" size="default" className="px-6 rounded-xl">
                  提案
                </Button>
              </form>
            </div>
          </motion.section>
        ) : (
          <motion.section
            key="results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl font-bold text-foreground">「{selection}」におすすめ</h2>
                <p className="text-muted-foreground mt-1">厳選したチョコレートをご用意しました。</p>
              </div>
              <Button variant="outline" size="sm" onClick={reset} className="rounded-full">
                <RefreshCw className="w-4 h-4 mr-2" /> やり直す
              </Button>
            </div>

            {recommendMutation.isPending ? (
              <div className="py-20 flex flex-col items-center justify-center text-muted-foreground">
                <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
                <p>あなたにぴったりのチョコレートを探しています...</p>
              </div>
            ) : recommendMutation.isError ? (
              <div className="p-6 bg-destructive/10 text-destructive rounded-2xl text-center">
                エラーが発生しました。もう一度お試しください。
              </div>
            ) : recommendMutation.data ? (
              <div className="space-y-8">
                <div className="bg-secondary/20 p-6 rounded-2xl border border-secondary/30">
                  <p className="text-lg text-foreground/90 font-medium leading-relaxed">
                    {recommendMutation.data.reason}
                  </p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recommendMutation.data.chocolates.map((choco) => (
                    <ChocolateCard key={choco.id} chocolate={choco} />
                  ))}
                </div>
                {recommendMutation.data.chocolates.length === 0 && (
                  <p className="text-center text-muted-foreground py-10">
                    条件に一致するチョコレートが見つかりませんでした。
                  </p>
                )}
              </div>
            ) : null}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
