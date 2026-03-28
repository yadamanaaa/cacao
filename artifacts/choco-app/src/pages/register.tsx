import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Eye, EyeOff, UserPlus, ArrowRight, ArrowLeft, Check } from "lucide-react";

const AGE_GROUPS = ["10代", "20代", "30代", "40代以上", "50代以上"];
const GENDERS = ["女性", "男性", "その他", "回答しない"];

const FREQUENCIES = ["ほぼ毎日", "週に数回", "月に数回", "イベント時のみ", "ほとんど食べない"];
const SCENES = ["自分へのご褒美", "作業中（仕事・勉強）", "リラックスタイム", "コーヒーと合わせて", "お酒と合わせて", "食後のデザート", "イベント（バレンタインなど）"];
const FLAVORS = ["甘め", "ビター", "フルーティー（酸味）", "ナッツ系", "ミルキー"];
const PRICES = ["〜250円", "250円〜500円", "500〜1,000円", "1,000〜3,000円", "3,000円以上"];

function SelectButton({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all border ${
        selected
          ? "bg-primary/20 border-primary text-primary"
          : "bg-card border-border text-muted-foreground hover:border-primary/50"
      }`}
    >
      {selected && <Check className="w-3.5 h-3.5 inline mr-1.5" />}
      {label}
    </button>
  );
}

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const { register } = useAuth();
  const [, navigate] = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nickname, setNickname] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [gender, setGender] = useState("");

  const [chocoFrequency, setChocoFrequency] = useState("");
  const [chocoScenes, setChocoScenes] = useState<string[]>([]);
  const [flavorPreferences, setFlavorPreferences] = useState<string[]>([]);
  const [avgPurchasePrice, setAvgPurchasePrice] = useState("");
  const [favoriteBrands, setFavoriteBrands] = useState("");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleArray = (arr: string[], item: string) => {
    return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
  };

  const step1Valid = email && password && /^[a-zA-Z0-9]{6,}$/.test(password) && nickname && ageGroup && gender;

  const handleSubmit = async () => {
    setError("");
    setIsSubmitting(true);
    const result = await register({
      email,
      password,
      nickname,
      ageGroup,
      gender,
      chocoFrequency: chocoFrequency || undefined,
      chocoScenes: chocoScenes.length > 0 ? chocoScenes : undefined,
      flavorPreferences: flavorPreferences.length > 0 ? flavorPreferences : undefined,
      avgPurchasePrice: avgPurchasePrice || undefined,
      favoriteBrands: favoriteBrands || undefined,
    });
    setIsSubmitting(false);
    if (result.error) {
      setError(result.error);
    } else {
      navigate("/");
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl font-bold text-foreground">新規登録</h1>
          <p className="text-muted-foreground mt-2">
            {step === 1 ? "STEP 1: アカウント作成" : "STEP 2: あなたについて教えてください（任意）"}
          </p>
          <div className="flex gap-2 justify-center mt-4">
            <div className={`h-1.5 w-16 rounded-full ${step >= 1 ? "bg-primary" : "bg-border"}`} />
            <div className={`h-1.5 w-16 rounded-full ${step >= 2 ? "bg-primary" : "bg-border"}`} />
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-xl border border-destructive/20">
              {error}
            </div>
          )}

          {step === 1 && (
            <>
              <div>
                <label className="text-sm font-bold text-foreground mb-1 block">メールアドレス <span className="text-destructive">*</span></label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  placeholder="your@email.com"
                />
              </div>

              <div>
                <label className="text-sm font-bold text-foreground mb-1 block">パスワード <span className="text-destructive">*</span></label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none pr-12"
                    placeholder="6文字以上の英数字"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {password && !/^[a-zA-Z0-9]{6,}$/.test(password) && (
                  <p className="text-xs text-destructive mt-1">6文字以上の英数字で入力してください</p>
                )}
              </div>

              <div>
                <label className="text-sm font-bold text-foreground mb-1 block">ニックネーム <span className="text-destructive">*</span></label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  placeholder="チョコ好き太郎"
                />
              </div>

              <div>
                <label className="text-sm font-bold text-foreground mb-2 block">年代 <span className="text-destructive">*</span></label>
                <div className="flex flex-wrap gap-2">
                  {AGE_GROUPS.map((a) => (
                    <SelectButton key={a} label={a} selected={ageGroup === a} onClick={() => setAgeGroup(a)} />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-foreground mb-2 block">性別 <span className="text-destructive">*</span></label>
                <div className="flex flex-wrap gap-2">
                  {GENDERS.map((g) => (
                    <SelectButton key={g} label={g} selected={gender === g} onClick={() => setGender(g)} />
                  ))}
                </div>
              </div>

              <Button
                className="w-full rounded-2xl py-6 text-base font-bold"
                disabled={!step1Valid}
                onClick={() => setStep(2)}
              >
                次へ <ArrowRight className="w-5 h-5 ml-2" />
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                既にアカウントをお持ちの方は
                <Link href="/login" className="text-primary hover:underline ml-1">ログイン</Link>
              </p>
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-xs text-muted-foreground bg-secondary/30 p-3 rounded-xl">
                より良いおすすめを提案するための質問です。あとから変更できます。
              </p>

              <div>
                <label className="text-sm font-bold text-foreground mb-2 block">チョコを食べる頻度</label>
                <div className="flex flex-wrap gap-2">
                  {FREQUENCIES.map((f) => (
                    <SelectButton key={f} label={f} selected={chocoFrequency === f} onClick={() => setChocoFrequency(chocoFrequency === f ? "" : f)} />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-foreground mb-2 block">チョコを食べるシーン（複数可）</label>
                <div className="flex flex-wrap gap-2">
                  {SCENES.map((s) => (
                    <SelectButton key={s} label={s} selected={chocoScenes.includes(s)} onClick={() => setChocoScenes(toggleArray(chocoScenes, s))} />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-foreground mb-2 block">好みの味（複数可）</label>
                <div className="flex flex-wrap gap-2">
                  {FLAVORS.map((f) => (
                    <SelectButton key={f} label={f} selected={flavorPreferences.includes(f)} onClick={() => setFlavorPreferences(toggleArray(flavorPreferences, f))} />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-foreground mb-2 block">1回あたりの平均チョコ購入価格</label>
                <div className="flex flex-wrap gap-2">
                  {PRICES.map((p) => (
                    <SelectButton key={p} label={p} selected={avgPurchasePrice === p} onClick={() => setAvgPurchasePrice(avgPurchasePrice === p ? "" : p)} />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-foreground mb-1 block">好きなチョコブランド・商品（自由記述）</label>
                <input
                  type="text"
                  value={favoriteBrands}
                  onChange={(e) => setFavoriteBrands(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  placeholder="例：GODIVA、Minimal、コアラのマーチ など"
                />
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 rounded-2xl py-6 text-base font-bold" onClick={() => setStep(1)}>
                  <ArrowLeft className="w-5 h-5 mr-2" /> 戻る
                </Button>
                <Button className="flex-1 rounded-2xl py-6 text-base font-bold" disabled={isSubmitting} onClick={handleSubmit}>
                  <UserPlus className="w-5 h-5 mr-2" />
                  {isSubmitting ? "登録中..." : "登録する"}
                </Button>
              </div>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full text-center text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                スキップして登録
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
