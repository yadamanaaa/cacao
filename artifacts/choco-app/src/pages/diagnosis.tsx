import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { useGetDiagnosis } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { ChocolateCard } from "@/components/chocolate-card";

const QUIZZES = {
  personality: [
    { id: "p1", text: "休日の過ごし方は？", options: [{ id: "A", text: "アクティブに外へ" }, { id: "B", text: "家でのんびり" }] },
    { id: "p2", text: "好きなファッションは？", options: [{ id: "A", text: "トレンド重視" }, { id: "B", text: "シンプル・定番" }] },
    { id: "p3", text: "友達との関係は？", options: [{ id: "A", text: "広く浅く" }, { id: "B", text: "狭く深く" }] },
    { id: "p4", text: "甘さの好みは？", options: [{ id: "A", text: "しっかり甘いのが好き" }, { id: "B", text: "甘さ控えめ・ビター派" }, { id: "C", text: "バランスが大事" }] },
    { id: "p5", text: "チョコにかける予算は？", options: [{ id: "A", text: "コスパ重視（〜¥500）" }, { id: "B", text: "たまの贅沢（¥500〜¥1,500）" }, { id: "C", text: "最高品質を求めたい（¥1,500〜）" }] },
    { id: "p6", text: "ブランドへのこだわりは？", options: [{ id: "A", text: "好きなブランドがある" }, { id: "B", text: "特にこだわらない" }, { id: "C", text: "新しいブランドを開拓したい" }] },
  ],
  mood_condition: [
    { id: "m1", text: "今の疲労度は？", options: [{ id: "A", text: "クタクタ" }, { id: "B", text: "ちょっと疲れた" }, { id: "C", text: "元気いっぱい" }] },
    { id: "m2", text: "どんな甘さが欲しい？", options: [{ id: "A", text: "ガツンと甘い" }, { id: "B", text: "控えめ" }, { id: "C", text: "苦味が欲しい" }] },
    { id: "m3", text: "今どんなシーン？", options: [{ id: "A", text: "仕事・勉強の合間" }, { id: "B", text: "リラックスタイム" }, { id: "C", text: "食後のデザート" }, { id: "D", text: "小腹が空いた" }] },
    { id: "m4", text: "好みの食感は？", options: [{ id: "A", text: "なめらか・口溶け" }, { id: "B", text: "パリッ・カリカリ" }, { id: "C", text: "もちもち・しっとり" }, { id: "D", text: "こだわらない" }] },
    { id: "m5", text: "何と合わせたい？", options: [{ id: "A", text: "コーヒー" }, { id: "B", text: "紅茶・お茶" }, { id: "C", text: "お酒" }, { id: "D", text: "そのまま食べたい" }] },
    { id: "m6", text: "予算感覚は？", options: [{ id: "A", text: "手軽に（〜¥500）" }, { id: "B", text: "ちょっと奮発（¥500〜¥1,500）" }, { id: "C", text: "自分へのご褒美（¥1,500〜）" }] },
  ]
};

export default function DiagnosisPage() {
  const [quizType, setQuizType] = useState<"personality" | "mood_condition" | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<{questionId: string, answer: string}[]>([]);
  
  const diagnosisMutation = useGetDiagnosis();

  const handleStart = (type: "personality" | "mood_condition") => {
    setQuizType(type);
    setStep(0);
    setAnswers([]);
    diagnosisMutation.reset();
  };

  const handleAnswer = (questionId: string, answerId: string) => {
    const newAnswers = [...answers, { questionId, answer: answerId }];
    setAnswers(newAnswers);
    
    if (quizType && step < QUIZZES[quizType].length - 1) {
      setStep(step + 1);
    } else if (quizType) {
      setStep(step + 1);
      diagnosisMutation.mutate({
        data: {
          diagnosisType: quizType,
          answers: newAnswers
        }
      });
    }
  };

  const reset = () => {
    setQuizType(null);
    setStep(0);
    setAnswers([]);
    diagnosisMutation.reset();
  };

  if (!quizType) {
    return (
      <div className="space-y-8">
        <section className="relative rounded-3xl overflow-hidden shadow-2xl bg-secondary">
          <div className="absolute inset-0">
            <img 
              src={`${import.meta.env.BASE_URL}images/diagnosis-bg.png`} 
              alt="Cozy cafe with chocolate" 
              className="w-full h-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 to-foreground/20" />
          </div>
          <div className="relative z-10 px-6 py-20 text-center text-white">
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">チョコレート診断</h1>
            <p className="text-lg text-white/90 max-w-md mx-auto">
              あなたに隠された魅力や、今の体調に最適なチョコレートを導き出します。
            </p>
          </div>
        </section>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div className="bg-card border-2 border-border hover:border-primary/50 p-8 rounded-3xl transition-all cursor-pointer group" onClick={() => handleStart("personality")}>
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="text-3xl">🎭</span>
            </div>
            <h2 className="font-serif text-2xl font-bold mb-3">パーソナリティ診断</h2>
            <p className="text-muted-foreground mb-2">いくつかの質問からあなたの性格を分析し、相性の良いチョコレートタイプをご提案します。</p>
            <p className="text-xs text-muted-foreground mb-6">甘さの好み・予算感・ブランド志向も考慮</p>
            <Button variant="ghost" className="p-0 text-primary hover:bg-transparent">
              診断を始める <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          <div className="bg-card border-2 border-border hover:border-secondary p-8 rounded-3xl transition-all cursor-pointer group" onClick={() => handleStart("mood_condition")}>
            <div className="w-16 h-16 bg-secondary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <span className="text-3xl">🌿</span>
            </div>
            <h2 className="font-serif text-2xl font-bold mb-3">体調・気分診断</h2>
            <p className="text-muted-foreground mb-2">今のあなたの疲労度や気分に合わせて、心と体を癒やす最適なチョコレートをご提案します。</p>
            <p className="text-xs text-muted-foreground mb-6">シーン・食感・ドリンクペアリングも診断</p>
            <Button variant="ghost" className="p-0 text-primary hover:bg-transparent">
              診断を始める <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestions = QUIZZES[quizType];
  const isComplete = step >= currentQuestions.length;

  return (
    <div className="max-w-2xl mx-auto py-8">
      <Button variant="ghost" onClick={reset} className="mb-8">
        <ArrowLeftIcon className="w-4 h-4 mr-2" /> トップへ戻る
      </Button>

      {!isComplete ? (
        <div className="bg-card border border-border p-8 md:p-12 rounded-3xl shadow-sm">
          <div className="mb-8 flex gap-2 justify-center">
            {currentQuestions.map((_, idx) => (
              <div key={idx} className={`h-2 rounded-full transition-all duration-500 ${idx === step ? "w-12 bg-primary" : idx < step ? "w-4 bg-primary/30" : "w-4 bg-muted"}`} />
            ))}
          </div>
          
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="text-center"
            >
              <p className="text-xs text-muted-foreground mb-2">Q{step + 1} / {currentQuestions.length}</p>
              <h2 className="font-serif text-3xl font-bold mb-10">{currentQuestions[step].text}</h2>
              <div className="space-y-4 max-w-md mx-auto">
                {currentQuestions[step].options.map(opt => (
                  <Button 
                    key={opt.id} 
                    variant="outline" 
                    className="w-full text-lg py-8 rounded-2xl hover:bg-primary/10 hover:border-primary/50"
                    onClick={() => handleAnswer(currentQuestions[step].id, opt.id)}
                  >
                    {opt.text}
                  </Button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {diagnosisMutation.isPending ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-32 text-center"
            >
              <div className="w-20 h-20 mx-auto border-4 border-muted border-t-primary rounded-full animate-spin mb-6" />
              <h2 className="font-serif text-2xl font-bold">診断中...</h2>
              <p className="text-muted-foreground mt-2">あなたにぴったりのチョコレートを分析しています。</p>
            </motion.div>
          ) : diagnosisMutation.data ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              <div className="bg-gradient-to-b from-card to-secondary p-8 md:p-12 rounded-3xl text-center relative overflow-hidden border border-border">
                <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
                <span className="inline-block px-4 py-1.5 bg-primary/20 text-primary rounded-full text-sm font-bold mb-6 backdrop-blur">
                  診断結果
                </span>
                <h2 className="font-serif text-3xl md:text-5xl font-bold mb-6 text-foreground">{diagnosisMutation.data.title}</h2>
                <p className="text-lg text-foreground/80 leading-relaxed mb-8">
                  {diagnosisMutation.data.description}
                </p>
                <div className="bg-primary/10 p-6 rounded-2xl border border-primary/20">
                  <p className="text-sm uppercase tracking-widest text-muted-foreground mb-2">おすすめのタイプ</p>
                  <p className="font-serif text-2xl font-bold text-primary">{diagnosisMutation.data.chocolateType}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-card border border-border p-6 rounded-3xl">
                  <h3 className="font-serif text-xl font-bold mb-4 border-b border-border pb-3">あなたの特徴</h3>
                  <ul className="space-y-3">
                    {diagnosisMutation.data.traits.map((trait, i) => (
                      <li key={i} className="flex items-start gap-3 text-muted-foreground">
                        <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
                        <span>{trait}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-card border border-border p-6 rounded-3xl">
                  <h3 className="font-serif text-xl font-bold mb-4 border-b border-border pb-3">アドバイス</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {diagnosisMutation.data.advice}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-2xl font-bold mb-6 text-center">おすすめのチョコレート</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {diagnosisMutation.data.recommendedChocolates.map(choco => (
                    <ChocolateCard key={choco.id} chocolate={choco} showCompare={false} />
                  ))}
                </div>
              </div>
              
              <div className="text-center pt-8">
                <Button variant="outline" size="lg" onClick={reset} className="rounded-xl">
                  もう一度診断する
                </Button>
              </div>
            </motion.div>
          ) : (
            <div className="text-center py-20 text-destructive">エラーが発生しました。</div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

function ArrowLeftIcon({ className }: { className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 19-7-7 7-7"></path><path d="M19 12H5"></path></svg>
}
