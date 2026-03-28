import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { LogOut, Save, Edit3, X, Check } from "lucide-react";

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
      className={`px-3 py-2 rounded-xl text-xs font-medium transition-all border ${
        selected
          ? "bg-primary/20 border-primary text-primary"
          : "bg-card border-border text-muted-foreground hover:border-primary/50"
      }`}
    >
      {selected && <Check className="w-3 h-3 inline mr-1" />}
      {label}
    </button>
  );
}

export default function MyPage() {
  const { user, updateProfile, logout } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const [editing, setEditing] = useState(false);
  const [nickname, setNickname] = useState(user?.nickname || "");
  const [ageGroup, setAgeGroup] = useState(user?.ageGroup || "");
  const [gender, setGender] = useState(user?.gender || "");
  const [chocoFrequency, setChocoFrequency] = useState(user?.chocoFrequency || "");
  const [chocoScenes, setChocoScenes] = useState<string[]>(user?.chocoScenes || []);
  const [flavorPreferences, setFlavorPreferences] = useState<string[]>(user?.flavorPreferences || []);
  const [avgPurchasePrice, setAvgPurchasePrice] = useState(user?.avgPurchasePrice || "");
  const [favoriteBrands, setFavoriteBrands] = useState(user?.favoriteBrands || "");
  const [newPassword, setNewPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const toggleArray = (arr: string[], item: string) => {
    return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
  };

  const handleSave = async () => {
    setIsSaving(true);
    const updates: Record<string, any> = {
      nickname, ageGroup, gender,
      chocoFrequency: chocoFrequency || null,
      chocoScenes,
      flavorPreferences,
      avgPurchasePrice: avgPurchasePrice || null,
      favoriteBrands: favoriteBrands || null,
    };
    if (newPassword) {
      if (!/^[a-zA-Z0-9]{6,}$/.test(newPassword)) {
        toast({ title: "パスワードは6文字以上の英数字で設定してください", variant: "destructive" });
        setIsSaving(false);
        return;
      }
      updates.password = newPassword;
    }
    const result = await updateProfile(updates);
    setIsSaving(false);
    if (result.error) {
      toast({ title: result.error, variant: "destructive" });
    } else {
      toast({ title: "プロフィールを更新しました" });
      setEditing(false);
      setNewPassword("");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleCancel = () => {
    setNickname(user?.nickname || "");
    setAgeGroup(user?.ageGroup || "");
    setGender(user?.gender || "");
    setChocoFrequency(user?.chocoFrequency || "");
    setChocoScenes(user?.chocoScenes || []);
    setFlavorPreferences(user?.flavorPreferences || []);
    setAvgPurchasePrice(user?.avgPurchasePrice || "");
    setFavoriteBrands(user?.favoriteBrands || "");
    setNewPassword("");
    setEditing(false);
  };

  if (!user) return null;

  return (
    <div className="space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">マイページ</h1>
          <p className="text-muted-foreground mt-1">{user.email}</p>
        </div>
        {!editing ? (
          <Button variant="outline" onClick={() => setEditing(true)} className="rounded-xl">
            <Edit3 className="w-4 h-4 mr-2" /> 編集
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleCancel} className="rounded-xl">
              <X className="w-4 h-4 mr-2" /> 取消
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="rounded-xl">
              <Save className="w-4 h-4 mr-2" /> {isSaving ? "保存中..." : "保存"}
            </Button>
          </div>
        )}
      </div>

      <section className="bg-card border border-border rounded-2xl p-6 space-y-5">
        <h2 className="text-sm tracking-widest uppercase text-muted-foreground">基本情報</h2>

        <div>
          <label className="text-sm font-bold text-foreground mb-1 block">ニックネーム</label>
          {editing ? (
            <input type="text" value={nickname} onChange={(e) => setNickname(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-card border-2 border-border focus:border-primary outline-none" />
          ) : (
            <p className="text-foreground/80">{user.nickname}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-bold text-foreground mb-2 block">年代</label>
          {editing ? (
            <div className="flex flex-wrap gap-2">
              {AGE_GROUPS.map((a) => (
                <SelectButton key={a} label={a} selected={ageGroup === a} onClick={() => setAgeGroup(a)} />
              ))}
            </div>
          ) : (
            <p className="text-foreground/80">{user.ageGroup}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-bold text-foreground mb-2 block">性別</label>
          {editing ? (
            <div className="flex flex-wrap gap-2">
              {GENDERS.map((g) => (
                <SelectButton key={g} label={g} selected={gender === g} onClick={() => setGender(g)} />
              ))}
            </div>
          ) : (
            <p className="text-foreground/80">{user.gender}</p>
          )}
        </div>

        {editing && (
          <div>
            <label className="text-sm font-bold text-foreground mb-1 block">新しいパスワード（変更する場合のみ）</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
              placeholder="6文字以上の英数字"
              className="w-full px-4 py-2.5 rounded-xl bg-card border-2 border-border focus:border-primary outline-none" />
          </div>
        )}
      </section>

      <section className="bg-card border border-border rounded-2xl p-6 space-y-5">
        <h2 className="text-sm tracking-widest uppercase text-muted-foreground">チョコレートの好み</h2>

        <div>
          <label className="text-sm font-bold text-foreground mb-2 block">食べる頻度</label>
          {editing ? (
            <div className="flex flex-wrap gap-2">
              {FREQUENCIES.map((f) => (
                <SelectButton key={f} label={f} selected={chocoFrequency === f} onClick={() => setChocoFrequency(chocoFrequency === f ? "" : f)} />
              ))}
            </div>
          ) : (
            <p className="text-foreground/80">{user.chocoFrequency || "未設定"}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-bold text-foreground mb-2 block">食べるシーン</label>
          {editing ? (
            <div className="flex flex-wrap gap-2">
              {SCENES.map((s) => (
                <SelectButton key={s} label={s} selected={chocoScenes.includes(s)} onClick={() => setChocoScenes(toggleArray(chocoScenes, s))} />
              ))}
            </div>
          ) : (
            <p className="text-foreground/80">{user.chocoScenes?.length ? user.chocoScenes.join("、") : "未設定"}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-bold text-foreground mb-2 block">好みの味</label>
          {editing ? (
            <div className="flex flex-wrap gap-2">
              {FLAVORS.map((f) => (
                <SelectButton key={f} label={f} selected={flavorPreferences.includes(f)} onClick={() => setFlavorPreferences(toggleArray(flavorPreferences, f))} />
              ))}
            </div>
          ) : (
            <p className="text-foreground/80">{user.flavorPreferences?.length ? user.flavorPreferences.join("、") : "未設定"}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-bold text-foreground mb-2 block">平均チョコ購入価格</label>
          {editing ? (
            <div className="flex flex-wrap gap-2">
              {PRICES.map((p) => (
                <SelectButton key={p} label={p} selected={avgPurchasePrice === p} onClick={() => setAvgPurchasePrice(avgPurchasePrice === p ? "" : p)} />
              ))}
            </div>
          ) : (
            <p className="text-foreground/80">{user.avgPurchasePrice || "未設定"}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-bold text-foreground mb-1 block">好きなブランド・商品</label>
          {editing ? (
            <input type="text" value={favoriteBrands} onChange={(e) => setFavoriteBrands(e.target.value)}
              placeholder="例：GODIVA、Minimal、コアラのマーチ など"
              className="w-full px-4 py-2.5 rounded-xl bg-card border-2 border-border focus:border-primary outline-none" />
          ) : (
            <p className="text-foreground/80">{user.favoriteBrands || "未設定"}</p>
          )}
        </div>
      </section>

      <Button variant="outline" onClick={handleLogout} className="w-full rounded-2xl py-5 text-base border-destructive/30 text-destructive hover:bg-destructive/10">
        <LogOut className="w-5 h-5 mr-2" /> ログアウト
      </Button>
    </div>
  );
}
