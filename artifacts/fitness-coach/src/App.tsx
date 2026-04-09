import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Onboarding from "@/pages/onboarding";
import Setup from "@/pages/setup";
import Dashboard from "@/pages/dashboard";
import PlanDetail from "@/pages/plan";
import Checkin from "@/pages/checkin";
import Coach from "@/pages/coach";
import History from "@/pages/history";
import Layout from "@/components/layout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Onboarding} />
      <Route path="/setup" component={Setup} />
      
      <Route path="/dashboard">
        <Layout><Dashboard /></Layout>
      </Route>
      <Route path="/plan">
        <Layout><PlanDetail /></Layout>
      </Route>
      <Route path="/checkin">
        <Layout><Checkin /></Layout>
      </Route>
      <Route path="/coach">
        <Layout><Coach /></Layout>
      </Route>
      <Route path="/history">
        <Layout><History /></Layout>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
