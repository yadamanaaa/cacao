import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  Download,
  Users,
  BarChart3,
  TrendingUp,
  Coffee,
  Heart,
  Star,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type Tab = "overview" | "users" | "segments" | "brands";

interface OverviewData {
  total_users: number;
  total_reviews: number;
  total_wishlists: number;
  users_with_reviews: number;
  users_with_wishlists: number;
  overall_avg_rating: number;
}

interface SegmentData {
  overview: OverviewData;
  ageGender: Array<Record<string, unknown>>;
  categoryPopularity: Array<Record<string, unknown>>;
  brandPopularity: Array<Record<string, unknown>>;
  sceneAnalysis: Array<Record<string, unknown>>;
  flavorBySegment: Array<Record<string, unknown>>;
  moodTagAnalysis: Array<Record<string, unknown>>;
  pairingAnalysis: Array<Record<string, unknown>>;
}

interface UserProfile {
  user_id: number;
  nickname: string;
  age_group: string;
  gender: string;
  choco_frequency: string;
  choco_scenes: string[];
  flavor_preferences: string[];
  avg_purchase_price: string;
  review_count: number;
  avg_rating: number;
  avg_sweetness: number;
  avg_bitterness: number;
  most_reviewed_category: string;
  wishlist_count: number;
  reviewed_brands: string[];
  top_mood_tags: string[];
  top_scene_tags: string[];
  top_pairing_drinks: string[];
}

function StatCard({ icon: Icon, label, value, sub }: { icon: typeof Users; label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="flex items-center gap-2 text-muted-foreground mb-1">
        <Icon className="w-4 h-4" />
        <span className="text-xs">{label}</span>
      </div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
    </div>
  );
}

function DataTable({ headers, rows, emptyText }: { headers: string[]; rows: Array<Record<string, unknown>>; emptyText?: string }) {
  if (rows.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">{emptyText || "データがありません"}</div>;
  }
  const keys = Object.keys(rows[0]);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            {headers.map((h, i) => (
              <th key={i} className="text-left py-2 px-3 text-muted-foreground font-medium whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} className="border-b border-border/50 hover:bg-muted/30">
              {keys.map((k, ci) => (
                <td key={ci} className="py-2 px-3 whitespace-nowrap">
                  {row[k] != null ? String(row[k]) : "-"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BarChartSimple({ data, labelKey, valueKey, maxValue }: {
  data: Array<Record<string, unknown>>;
  labelKey: string;
  valueKey: string;
  maxValue?: number;
}) {
  if (data.length === 0) return <div className="text-center py-4 text-muted-foreground text-sm">データなし</div>;
  const max = maxValue || Math.max(...data.map(d => Number(d[valueKey]) || 0), 1);
  return (
    <div className="space-y-2">
      {data.slice(0, 10).map((d, i) => {
        const val = Number(d[valueKey]) || 0;
        const pct = (val / max) * 100;
        return (
          <div key={i} className="flex items-center gap-3">
            <div className="w-28 text-xs text-muted-foreground truncate text-right">{String(d[labelKey] || "-")}</div>
            <div className="flex-1 h-6 bg-muted/30 rounded-full overflow-hidden">
              <div className="h-full bg-primary/60 rounded-full flex items-center justify-end pr-2 transition-all duration-500" style={{ width: `${Math.max(pct, 5)}%` }}>
                <span className="text-[10px] text-foreground font-medium">{val}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function AnalyticsPage() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<Tab>("overview");
  const [segmentData, setSegmentData] = useState<SegmentData | null>(null);
  const [userProfiles, setUserProfiles] = useState<UserProfile[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [segRes, userRes] = await Promise.all([
        fetch(`${BASE}/api/admin/analytics/segment-summary`, { credentials: "include" }),
        fetch(`${BASE}/api/admin/analytics/user-profiles`, { credentials: "include" }),
      ]);
      if (segRes.ok) setSegmentData(await segRes.json());
      if (userRes.ok) setUserProfiles(await userRes.json());
    } catch (e) {
      console.error("Failed to fetch analytics:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const downloadCsv = async (type: "user-profiles" | "segment-summary") => {
    setDownloading(true);
    try {
      const res = await fetch(`${BASE}/api/admin/analytics/export/${type}`, { credentials: "include" });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = type === "user-profiles" ? "cacaolog_user_profiles.csv" : "cacaolog_segment_summary.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Download error:", e);
    } finally {
      setDownloading(false);
    }
  };

  const tabs: Array<{ id: Tab; label: string; icon: typeof Users }> = [
    { id: "overview", label: "概要", icon: BarChart3 },
    { id: "users", label: "ユーザー別", icon: Users },
    { id: "segments", label: "セグメント", icon: TrendingUp },
    { id: "brands", label: "ブランド", icon: Star },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">分析データを読み込み中...</span>
      </div>
    );
  }

  const overview = segmentData?.overview;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/admin")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">顧客分析ダッシュボード</h1>
            <p className="text-sm text-muted-foreground">ユーザーの嗜好・行動データに基づく分析</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => downloadCsv("user-profiles")} disabled={downloading}>
            <Download className="w-4 h-4 mr-1" />
            ユーザー別CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => downloadCsv("segment-summary")} disabled={downloading}>
            <Download className="w-4 h-4 mr-1" />
            集計CSV
          </Button>
        </div>
      </div>

      <div className="flex gap-1 bg-muted/30 rounded-lg p-1">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 rounded-md text-sm transition-colors flex-1 justify-center",
              tab === t.id ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <StatCard icon={Users} label="総ユーザー数" value={overview.total_users} />
            <StatCard icon={Star} label="総レビュー数" value={overview.total_reviews}
              sub={`${overview.users_with_reviews}人がレビュー済み`} />
            <StatCard icon={Heart} label="ウィッシュリスト" value={overview.total_wishlists}
              sub={`${overview.users_with_wishlists}人が利用`} />
            <StatCard icon={BarChart3} label="全体平均評価" value={overview.overall_avg_rating || "-"} />
            <StatCard icon={TrendingUp} label="レビュー率"
              value={overview.total_users > 0 ? `${Math.round((overview.users_with_reviews / overview.total_users) * 100)}%` : "-"}
              sub={`${overview.users_with_reviews} / ${overview.total_users}`} />
            <StatCard icon={Coffee} label="ウィッシュリスト率"
              value={overview.total_users > 0 ? `${Math.round((overview.users_with_wishlists / overview.total_users) * 100)}%` : "-"}
              sub={`${overview.users_with_wishlists} / ${overview.total_users}`} />
          </div>

          {segmentData.pairingAnalysis.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-4">
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Coffee className="w-4 h-4 text-primary" />
                ペアリングドリンク人気
              </h3>
              <BarChartSimple data={segmentData.pairingAnalysis} labelKey="drink" valueKey="mention_count" />
            </div>
          )}

          {segmentData.moodTagAnalysis.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-4">
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Heart className="w-4 h-4 text-primary" />
                ムードタグ別レビュー数
              </h3>
              <BarChartSimple data={segmentData.moodTagAnalysis} labelKey="mood_tag" valueKey="review_count" />
            </div>
          )}
        </div>
      )}

      {tab === "users" && userProfiles && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-medium mb-3">ユーザー別プロフィール・嗜好（{userProfiles.length}人）</h3>
            {userProfiles.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">ユーザーデータがありません</div>
            ) : (
              <div className="space-y-3">
                {userProfiles.map((u) => (
                  <div key={u.user_id} className="border border-border/50 rounded-lg p-3 hover:bg-muted/20 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{u.nickname}</span>
                        <span className="text-xs text-muted-foreground bg-muted/40 px-2 py-0.5 rounded">{u.age_group} / {u.gender}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>レビュー: {u.review_count}</span>
                        <span>WL: {u.wishlist_count}</span>
                        {u.avg_rating && <span className="text-primary">★ {u.avg_rating}</span>}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                      {u.choco_frequency && (
                        <div><span className="text-muted-foreground">購入頻度: </span>{u.choco_frequency}</div>
                      )}
                      {u.avg_purchase_price && (
                        <div><span className="text-muted-foreground">価格帯: </span>{u.avg_purchase_price}</div>
                      )}
                      {u.most_reviewed_category && (
                        <div><span className="text-muted-foreground">最多カテゴリ: </span>{u.most_reviewed_category}</div>
                      )}
                      {u.avg_sweetness != null && u.avg_bitterness != null && (
                        <div><span className="text-muted-foreground">甘/苦: </span>{u.avg_sweetness}/{u.avg_bitterness}</div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {u.flavor_preferences?.map((f, i) => (
                        <span key={i} className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded">{f}</span>
                      ))}
                      {u.top_pairing_drinks?.map((d, i) => (
                        <span key={`d-${i}`} className="text-[10px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded">{d}</span>
                      ))}
                      {u.top_mood_tags?.map((m, i) => (
                        <span key={`m-${i}`} className="text-[10px] bg-pink-500/10 text-pink-400 px-1.5 py-0.5 rounded">{m}</span>
                      ))}
                      {u.reviewed_brands?.map((b, i) => (
                        <span key={`b-${i}`} className="text-[10px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded">{b}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "segments" && segmentData && (
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-medium mb-3">年代×性別セグメント</h3>
            <DataTable
              headers={["年代", "性別", "人数", "レビュー数", "平均評価", "平均甘さ", "平均苦さ"]}
              rows={segmentData.ageGender}
              emptyText="ユーザーデータがありません"
            />
          </div>

          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-medium mb-3">カテゴリ別人気度</h3>
            <DataTable
              headers={["カテゴリ", "レビューユーザー", "レビュー数", "平均評価", "WLユーザー"]}
              rows={segmentData.categoryPopularity}
              emptyText="レビューデータがありません"
            />
          </div>

          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-medium mb-3">消費シーン分析</h3>
            {segmentData.sceneAnalysis.length > 0 ? (
              <BarChartSimple data={segmentData.sceneAnalysis} labelKey="scene" valueKey="user_count" />
            ) : (
              <div className="text-center py-4 text-muted-foreground text-sm">データなし</div>
            )}
          </div>

          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-medium mb-3">フレーバー好み × セグメント</h3>
            <DataTable
              headers={["年代", "性別", "フレーバー", "人数"]}
              rows={segmentData.flavorBySegment}
              emptyText="データがありません"
            />
          </div>
        </div>
      )}

      {tab === "brands" && segmentData && (
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-medium mb-3">ブランド別レビュー・ウィッシュリスト</h3>
            <DataTable
              headers={["ブランド", "国", "レビューユーザー", "レビュー数", "平均評価", "WLユーザー"]}
              rows={segmentData.brandPopularity}
              emptyText="データがありません"
            />
          </div>

          {segmentData.brandPopularity.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-4">
              <h3 className="text-sm font-medium mb-3">ブランド別レビュー数</h3>
              <BarChartSimple data={segmentData.brandPopularity} labelKey="brand_name" valueKey="review_count" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
