import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import { CompareProvider } from "@/hooks/use-compare-store";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { type ReactNode } from "react";

import Home from "@/pages/home";
import SearchPage from "@/pages/search";
import ComparePage from "@/pages/compare";
import ProductDetailPage from "@/pages/product-detail";
import ProductRegisterPage from "@/pages/product-register";
import CollectionPage from "@/pages/collection";
import DiagnosisPage from "@/pages/diagnosis";
import AdminPage from "@/pages/admin";
import MasterPage from "@/pages/master";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import MyPage from "@/pages/mypage";
import ForgotPasswordPage from "@/pages/forgot-password";
import ResetPasswordPage from "@/pages/reset-password";
import AnalyticsPage from "@/pages/analytics";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="py-20 text-center text-muted-foreground">読み込み中...</div>;
  if (!user) return <Redirect to="/login" />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="py-20 text-center text-muted-foreground">読み込み中...</div>;
  if (!user) return <Redirect to="/login" />;
  if (!user.isAdmin) return <Redirect to="/" />;
  return <>{children}</>;
}

function GuestOnly({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="py-20 text-center text-muted-foreground">読み込み中...</div>;
  if (user) return <Redirect to="/" />;
  return <>{children}</>;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/login">{() => <GuestOnly><LoginPage /></GuestOnly>}</Route>
        <Route path="/register">{() => <GuestOnly><RegisterPage /></GuestOnly>}</Route>
        <Route path="/forgot-password">{() => <GuestOnly><ForgotPasswordPage /></GuestOnly>}</Route>
        <Route path="/reset-password">{() => <ResetPasswordPage />}</Route>
        <Route path="/">{() => <RequireAuth><Home /></RequireAuth>}</Route>
        <Route path="/search">{() => <RequireAuth><SearchPage /></RequireAuth>}</Route>
        <Route path="/compare">{() => <RequireAuth><ComparePage /></RequireAuth>}</Route>
        <Route path="/product/register">{() => <RequireAuth><ProductRegisterPage /></RequireAuth>}</Route>
        <Route path="/product/:id">{() => <RequireAuth><ProductDetailPage /></RequireAuth>}</Route>
        <Route path="/collection">{() => <RequireAuth><CollectionPage /></RequireAuth>}</Route>
        <Route path="/diagnosis">{() => <RequireAuth><DiagnosisPage /></RequireAuth>}</Route>
        <Route path="/admin">{() => <RequireAdmin><AdminPage /></RequireAdmin>}</Route>
        <Route path="/master">{() => <RequireAdmin><MasterPage /></RequireAdmin>}</Route>
        <Route path="/analytics">{() => <RequireAdmin><AnalyticsPage /></RequireAdmin>}</Route>
        <Route path="/mypage">{() => <RequireAuth><MyPage /></RequireAuth>}</Route>
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CompareProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </CompareProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
