import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";

const API = import.meta.env.BASE_URL + "api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch(`${API}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "エラーが発生しました");
      } else {
        setSent(true);
      }
    } catch {
      setError("通信エラーが発生しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-full max-w-md text-center">
          <div className="bg-card border border-border rounded-2xl p-8 space-y-5">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
            <h2 className="font-serif text-2xl font-bold text-foreground">メール送信完了</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              入力されたメールアドレスが登録されている場合、パスワードリセットのリンクを送信しました。
            </p>
            <p className="text-muted-foreground text-sm leading-relaxed">
              メールが届かない場合は、迷惑メールフォルダもご確認ください。
            </p>
            <Link href="/login">
              <Button variant="outline" className="rounded-2xl mt-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                ログイン画面に戻る
              </Button>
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
          <h1 className="font-serif text-3xl font-bold text-foreground">パスワードをお忘れですか？</h1>
          <p className="text-muted-foreground mt-2">登録したメールアドレスにリセットリンクを送信します</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 space-y-5">
          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-xl border border-destructive/20">
              {error}
            </div>
          )}

          <div>
            <label className="text-sm font-bold text-foreground mb-1 block">メールアドレス</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
              placeholder="your@email.com"
            />
          </div>

          <Button type="submit" className="w-full rounded-2xl py-6 text-base font-bold" disabled={isSubmitting}>
            <Mail className="w-5 h-5 mr-2" />
            {isSubmitting ? "送信中..." : "リセットリンクを送信"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            <Link href="/login" className="text-primary hover:underline">
              <ArrowLeft className="w-4 h-4 inline mr-1" />
              ログイン画面に戻る
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
