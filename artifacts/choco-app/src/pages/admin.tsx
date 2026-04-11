import { useState } from "react";
import { ArrowLeft, CheckCircle, XCircle, Trash2, GitMerge, Database, BarChart3 } from "lucide-react";
import {
  useListPendingProducts,
  useListPendingBrands,
  useListReviewReports,
  useListDuplicateReports,
  useUpdateProductStatus,
  useUpdateBrandStatus,
  useAdminDeleteReview,
  useUpdateReviewReportStatus,
  useUpdateDuplicateReportStatus,
  useMergeProducts,
  useMergeBrands,
  getListPendingProductsQueryKey,
  getListPendingBrandsQueryKey,
  getListReviewReportsQueryKey,
  getListDuplicateReportsQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";

type Tab = "products" | "brands" | "reviews" | "duplicates";

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("products");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const { data: pendingProducts } = useListPendingProducts();
  const { data: pendingBrands } = useListPendingBrands();
  const { data: reviewReports } = useListReviewReports();
  const { data: duplicateReports } = useListDuplicateReports();

  const updateProductStatus = useUpdateProductStatus();
  const updateBrandStatus = useUpdateBrandStatus();
  const adminDeleteReview = useAdminDeleteReview();
  const updateReviewReportStatus = useUpdateReviewReportStatus();
  const updateDuplicateReportStatus = useUpdateDuplicateReportStatus();
  const mergeProducts = useMergeProducts();
  const mergeBrands = useMergeBrands();

  const handleProductStatus = (id: number, status: "approved" | "rejected") => {
    updateProductStatus.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPendingProductsQueryKey() });
          toast({ title: status === "approved" ? "承認しました" : "却下しました" });
        },
      }
    );
  };

  const handleBrandStatus = (id: number, status: "approved" | "rejected") => {
    updateBrandStatus.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPendingBrandsQueryKey() });
          toast({ title: status === "approved" ? "承認しました" : "却下しました" });
        },
      }
    );
  };

  const handleDeleteReview = (reviewId: number, reportId: number) => {
    if (!confirm("このレビューを削除しますか？")) return;
    adminDeleteReview.mutate(
      { id: reviewId },
      {
        onSuccess: () => {
          updateReviewReportStatus.mutate(
            { id: reportId, data: { status: "resolved" } },
            {
              onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getListReviewReportsQueryKey() });
                toast({ title: "レビューを削除し、通報を解決済みにしました" });
              },
            }
          );
        },
      }
    );
  };

  const handleDismissReviewReport = (reportId: number) => {
    updateReviewReportStatus.mutate(
      { id: reportId, data: { status: "dismissed" } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListReviewReportsQueryKey() });
          toast({ title: "通報を却下しました" });
        },
      }
    );
  };

  const handleDismissDuplicateReport = (reportId: number) => {
    updateDuplicateReportStatus.mutate(
      { id: reportId, data: { status: "dismissed" } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDuplicateReportsQueryKey() });
          toast({ title: "通報を却下しました" });
        },
      }
    );
  };

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "products", label: "商品承認", count: pendingProducts?.length },
    { key: "brands", label: "ブランド承認", count: pendingBrands?.length },
    { key: "reviews", label: "レビュー通報", count: reviewReports?.filter((r) => r.status === "pending").length },
    { key: "duplicates", label: "重複通報", count: duplicateReports?.filter((r) => r.status === "pending").length },
  ];

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="font-serif text-2xl font-bold text-foreground">管理者ダッシュボード</h1>
          <p className="text-sm text-muted-foreground">コンテンツの承認・管理</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate("/analytics")} className="gap-1.5">
          <BarChart3 className="w-4 h-4" />
          顧客分析
        </Button>
        <Button variant="outline" size="sm" onClick={() => navigate("/master")} className="gap-1.5">
          <Database className="w-4 h-4" />
          マスター管理
        </Button>
      </div>

      <div className="flex p-1 bg-muted/50 rounded-2xl overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
              tab === t.key ? "bg-card shadow-md text-primary" : "text-muted-foreground"
            }`}
          >
            {t.label}
            {t.count !== undefined && t.count > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 text-[10px] rounded-full bg-destructive text-destructive-foreground">
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "products" && (
        <div className="space-y-4">
          {pendingProducts && pendingProducts.length > 0 ? (
            pendingProducts.map((p) => (
              <div key={p.id} className="bg-card border border-border p-4 rounded-2xl">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-foreground">{p.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      カテゴリー: {p.category} | ID: {p.id}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleProductStatus(p.id, "approved")}
                      className="bg-green-700 hover:bg-green-600"
                    >
                      <CheckCircle className="w-4 h-4 mr-1" /> 承認
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleProductStatus(p.id, "rejected")}
                    >
                      <XCircle className="w-4 h-4 mr-1" /> 却下
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-muted-foreground py-10">承認待ちの商品はありません</p>
          )}
        </div>
      )}

      {tab === "brands" && (
        <div className="space-y-4">
          {pendingBrands && pendingBrands.length > 0 ? (
            pendingBrands.map((b) => (
              <div key={b.id} className="bg-card border border-border p-4 rounded-2xl">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-foreground">{b.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {b.country || "国未設定"} | ID: {b.id}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleBrandStatus(b.id, "approved")}
                      className="bg-green-700 hover:bg-green-600"
                    >
                      <CheckCircle className="w-4 h-4 mr-1" /> 承認
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleBrandStatus(b.id, "rejected")}
                    >
                      <XCircle className="w-4 h-4 mr-1" /> 却下
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-muted-foreground py-10">承認待ちのブランドはありません</p>
          )}
        </div>
      )}

      {tab === "reviews" && (
        <div className="space-y-4">
          {reviewReports && reviewReports.filter((r) => r.status === "pending").length > 0 ? (
            reviewReports
              .filter((r) => r.status === "pending")
              .map((report) => (
                <div key={report.id} className="bg-card border border-border p-4 rounded-2xl">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-bold text-foreground">レビューID: {report.reviewId}</p>
                      <p className="text-sm text-foreground/80 mt-1">理由: {report.reason}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        通報者ID: {report.userId} | {new Date(report.createdAt!).toLocaleDateString("ja-JP")}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteReview(report.reviewId, report.id)}
                      >
                        <Trash2 className="w-4 h-4 mr-1" /> 削除
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDismissReviewReport(report.id)}
                      >
                        却下
                      </Button>
                    </div>
                  </div>
                </div>
              ))
          ) : (
            <p className="text-center text-muted-foreground py-10">未処理の通報はありません</p>
          )}
        </div>
      )}

      {tab === "duplicates" && (
        <div className="space-y-4">
          {duplicateReports && duplicateReports.filter((r) => r.status === "pending").length > 0 ? (
            duplicateReports
              .filter((r) => r.status === "pending")
              .map((report) => (
                <div key={report.id} className="bg-card border border-border p-4 rounded-2xl">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {report.entityType === "product" ? "商品" : "ブランド"}の重複
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        元ID: {report.sourceId} → 重複ID: {report.duplicateId}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        通報者ID: {report.userId} | {new Date(report.createdAt!).toLocaleDateString("ja-JP")}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          if (!confirm("マージしますか？")) return;
                          const mutationFn = report.entityType === "product" ? mergeProducts : mergeBrands;
                          mutationFn.mutate(
                            { data: { keepId: report.sourceId, mergeId: report.duplicateId } },
                            {
                              onSuccess: () => {
                                updateDuplicateReportStatus.mutate(
                                  { id: report.id, data: { status: "resolved" } },
                                  {
                                    onSuccess: () => {
                                      queryClient.invalidateQueries({ queryKey: getListDuplicateReportsQueryKey() });
                                      toast({ title: "マージしました" });
                                    },
                                  }
                                );
                              },
                            }
                          );
                        }}
                        className="bg-blue-700 hover:bg-blue-600"
                      >
                        <GitMerge className="w-4 h-4 mr-1" /> マージ
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDismissDuplicateReport(report.id)}
                      >
                        却下
                      </Button>
                    </div>
                  </div>
                </div>
              ))
          ) : (
            <p className="text-center text-muted-foreground py-10">未処理の重複通報はありません</p>
          )}
        </div>
      )}
    </div>
  );
}
