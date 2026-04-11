import { useState } from "react";
import { Link, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, KeyRound, CheckCircle, AlertTriangle } from "lucide-react";

const API = import.meta.env.BASE_URL + "api";

export default function ResetPasswordPage() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const token = params.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  if (!token) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-full max-w-md text-center">
          <div className="bg-card border border-border rounded-2xl p-8 space-y-5">
            <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto" />
            <h2 className="font-serif text-2xl font-bold text-foreground">無効なリンク</h2>
            <p className="text-muted-foreground text-sm">
              このリンクは無効です。パスワードリセットを再度お試しください。
            </p>
            <Link href="/forgot-password">
              <Button className="rounded-2xl mt-4">パスワードリセットをやり直す</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("パスワードが一致しません");
      return;
    }

    if (!/^[a-zA-Z0-9]{6,}$/.test(password)) {
      setError("パスワードは6文字以上の英数字で設定してください");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(`${API}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "エラーが発生しました");
      } else {
        setSuccess(true);
      }
    } catch {
      setError("通信エラーが発生しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-full max-w-md text-center">
          <div className="bg-card border border-border rounded-2xl p-8 space-y-5">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
            <h2 className="font-serif text-2xl font-bold text-foreground">パスワード再設定完了</h2>
            <p className="text-muted-foreground text-sm">
              新しいパスワードでログインしてください。
            </p>
            <Link href="/login">
              <Button className="rounded-2xl mt-4">ログイン画面へ</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl font-bold text-foreground">新しいパスワードを設定</h1>
          <p className="text-muted-foreground mt-2">6文字以上の英数字で入力してください</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 space-y-5">
          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-xl border border-destructive/20">
              {error}
            </div>
          )}

          <div>
            <label className="text-sm font-bold text-foreground mb-1 block">新しいパスワード</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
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
          </div>

          <div>
            <label className="text-sm font-bold text-foreground mb-1 block">パスワード確認</label>
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
              placeholder="もう一度入力してください"
            />
          </div>

          <Button type="submit" className="w-full rounded-2xl py-6 text-base font-bold" disabled={isSubmitting}>
            <KeyRound className="w-5 h-5 mr-2" />
            {isSubmitting ? "設定中..." : "パスワードを再設定する"}
          </Button>
        </form>
      </div>
    </div>
  );
}
