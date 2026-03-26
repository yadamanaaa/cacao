import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChocolateCard } from "@/components/chocolate-card";
import { useGetRecommendations } from "@workspace/api-client-react";

const MOOD_CARDS = [
  { label: "ゆっくりしたい", sub: "夜の自分時間", icon: "🌙" },
  { label: "集中したい", sub: "仕事・勉強中", icon: "☕" },
  { label: "祝いたい", sub: "誰かと特別な日", icon: "✨" },
  { label: "贈り物", sub: "大切な人へ", icon: "🎁" },
  { label: "疲れた", sub: "仕事後のご褒美", icon: "🌿" },
  { label: "冒険したい", sub: "新しい味へ", icon: "🗺️" },
  { label: "朝の一口", sub: "一日の始まりに", icon: "🌅" },
  { label: "自分へご褒美", sub: "特別なひとりの時間", icon: "💝" },
  { label: "食後のデザート", sub: "食事の締めくくりに", icon: "🍽️" },
  { label: "小腹が空いた", sub: "手軽に満たしたい", icon: "🍫" },
  { label: "イベント", sub: "バレンタイン・記念日", icon: "🎉" },
];

const PAIRINGS = [
  { label: "コーヒー", icon: "☕" },
  { label: "ウイスキー", icon: "🥃" },
  { label: "赤ワイン", icon: "🍷" },
  { label: "お茶・紅茶", icon: "🍵" },
  { label: "牛乳", icon: "🥛" },
  { label: "シャンパン", icon: "🥂" },
  { label: "なし（そのまま）", icon: "🍫" },
];

const SWEETNESS_OPTIONS = [
  { label: "しっかり甘い", value: "甘い", icon: "🍯" },
  { label: "控えめ", value: "控えめ", icon: "🌿" },
  { label: "ビター寄り", value: "ビター", icon: "🖤" },
  { label: "こだわらない", value: "", icon: "🤷" },
];

const BUDGET_OPTIONS = [
  { label: "〜¥500", value: "〜¥500" },
  { label: "¥500〜¥1,000", value: "¥500〜¥1,000" },
  { label: "¥1,000〜¥2,000", value: "¥1,000〜¥2,000" },
  { label: "¥2,000〜", value: "¥2,000〜" },
  { label: "気にしない", value: "" },
];

export default function Home() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedPairing, setSelectedPairing] = useState<string | null>(null);
  const [selectedSweetness, setSelectedSweetness] = useState<string | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [freeText, setFreeText] = useState("");
  const [showResults, setShowResults] = useState(false);

  const recommendMutation = useGetRecommendations();

  const handleMoodSelect = (mood: string) => {
    setSelectedMood(mood === selectedMood ? null : mood);
  };

  const handlePairingSelect = (pairing: string) => {
    setSelectedPairing(pairing === selectedPairing ? null : pairing);
  };

  const handleRecommend = () => {
    if (!selectedMood && !selectedPairing) return;
    setShowResults(true);
    const extras: string[] = [];
    if (selectedSweetness) extras.push(`甘さ: ${selectedSweetness}`);
    if (selectedBudget) extras.push(`予算: ${selectedBudget}`);

    recommendMutation.mutate({
      data: {
        mood: selectedMood || undefined,
        pairing: selectedPairing || undefined,
        freeText: extras.length > 0 ? extras.join("、") : undefined,
      }
    });
  };

  const handleFreeTextRecommend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!freeText.trim()) return;
    setShowResults(true);
    recommendMutation.mutate({
      data: { freeText }
    });
  };

  const reset = () => {
    setSelectedMood(null);
    setSelectedPairing(null);
    setSelectedSweetness(null);
    setSelectedBudget(null);
    setFreeText("");
    setShowResults(false);
    recommendMutation.reset();
  };

  const hasSelection = selectedMood || selectedPairing;

  return (
    <div className="space-y-12">
      <section className="relative rounded-3xl overflow-hidden shadow-2xl bg-card border border-border">
        <div className="absolute inset-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-chocolate.png`} 
            alt="Delicious poured chocolate" 
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card/95 via-card/60 to-transparent" />
        </div>
        <div className="relative z-10 px-6 py-16 md:py-24 text-center text-foreground">
          <Sparkles className="w-10 h-10 mx-auto mb-4 text-primary" />
          <h1 className="font-serif text-3xl md:text-5xl font-bold mb-4 leading-tight">
            今のあなたに、<br/>最高のひと粒を。
          </h1>
          <p className="text-lg md:text-xl text-foreground/80 max-w-xl mx-auto font-medium">
            気分やシーンに合わせて、今のあなたにぴったりのチョコレートをご提案します。
          </p>
        </div>
      </section>

      <AnimatePresence mode="wait">
        {!showResults ? (
          <motion.section 
            key="selection"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl mx-auto space-y-12"
          >
            <div>
              <h2 className="font-serif text-xl md:text-2xl font-bold text-center mb-2">どんな気分？</h2>
              <p className="text-center text-muted-foreground text-sm mb-6">今の気分やシーンに合ったチョコレートをご提案します</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
                {MOOD_CARDS.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handleMoodSelect(item.label)}
                    className={`relative flex flex-col items-center gap-2 p-5 md:p-6 rounded-2xl border-2 transition-all duration-200 hover:shadow-md ${
                      selectedMood === item.label
                        ? "border-primary bg-primary/10 shadow-md"
                        : "border-border bg-card hover:border-primary/30"
                    }`}
                  >
                    <span className="text-3xl md:text-4xl">{item.icon}</span>
                    <span className="font-bold text-sm md:text-base text-foreground">{item.label}</span>
                    <span className="text-xs text-muted-foreground">{item.sub}</span>
                    {selectedMood === item.label && (
                      <motion.div
                        layoutId="mood-check"
                        className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center"
                      >
                        <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </motion.div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-border pt-10">
              <p className="text-[10px] tracking-[0.3em] text-center text-muted-foreground mb-2 uppercase">Pairing</p>
              <h2 className="font-serif text-xl md:text-2xl font-bold text-center mb-6">合わせる飲み物は？</h2>
              <div className="flex flex-wrap justify-center gap-3">
                {PAIRINGS.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handlePairingSelect(item.label)}
                    className={`flex items-center gap-2 px-5 py-3 rounded-full border-2 transition-all duration-200 hover:shadow-sm text-sm font-medium ${
                      selectedPairing === item.label
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card text-foreground hover:border-primary/30"
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {hasSelection && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <div className="border-t border-border pt-10">
                  <p className="text-[10px] tracking-[0.3em] text-center text-muted-foreground mb-2 uppercase">Preference</p>
                  <h2 className="font-serif text-xl md:text-2xl font-bold text-center mb-6">好みをもう少し教えて</h2>

                  <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
                    <div>
                      <p className="text-sm font-bold text-foreground mb-3">甘さの好み</p>
                      <div className="grid grid-cols-2 gap-2">
                        {SWEETNESS_OPTIONS.map((opt) => (
                          <button
                            key={opt.label}
                            onClick={() => setSelectedSweetness(selectedSweetness === opt.value ? null : opt.value)}
                            className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                              selectedSweetness === opt.value
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-card text-foreground hover:border-primary/30"
                            }`}
                          >
                            <span>{opt.icon}</span>
                            <span>{opt.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-bold text-foreground mb-3">予算</p>
                      <div className="grid grid-cols-2 gap-2">
                        {BUDGET_OPTIONS.map((opt) => (
                          <button
                            key={opt.label}
                            onClick={() => setSelectedBudget(selectedBudget === opt.value ? null : opt.value)}
                            className={`px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                              selectedBudget === opt.value
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-card text-foreground hover:border-primary/30"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center pt-4">
                  <Button
                    size="lg"
                    className="px-10 py-6 rounded-2xl text-lg font-bold shadow-lg"
                    onClick={handleRecommend}
                  >
                    <Sparkles className="w-5 h-5 mr-2" />
                    おすすめを見る
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </div>
              </motion.div>
            )}

            <div className="border-t border-border pt-8">
              <h3 className="font-serif text-lg font-bold text-center mb-4">自由にリクエストする</h3>
              <form onSubmit={handleFreeTextRecommend} className="flex gap-2 max-w-lg mx-auto">
                <input
                  type="text"
                  placeholder="例：ナッツが入ったビターチョコ..."
                  value={freeText}
                  onChange={(e) => setFreeText(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl bg-card border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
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
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-foreground">
                  {selectedMood && selectedPairing
                    ? `「${selectedMood}」×「${selectedPairing}」`
                    : selectedMood
                    ? `「${selectedMood}」`
                    : selectedPairing
                    ? `「${selectedPairing}」と合う`
                    : freeText
                    ? `「${freeText}」`
                    : ""}
                  におすすめ
                </h2>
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
