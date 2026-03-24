import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import { CompareProvider } from "@/hooks/use-compare-store";

// Pages
import Home from "@/pages/home";
import SearchPage from "@/pages/search";
import ComparePage from "@/pages/compare";
import ChocolateDetailPage from "@/pages/chocolate-detail";
import CollectionPage from "@/pages/collection";
import DiagnosisPage from "@/pages/diagnosis";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/search" component={SearchPage} />
        <Route path="/compare" component={ComparePage} />
        <Route path="/chocolate/:id" component={ChocolateDetailPage} />
        <Route path="/collection" component={CollectionPage} />
        <Route path="/diagnosis" component={DiagnosisPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CompareProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </CompareProvider>
    </QueryClientProvider>
  );
}

export default App;
