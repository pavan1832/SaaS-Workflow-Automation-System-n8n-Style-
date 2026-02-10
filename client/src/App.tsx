import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import CrmList from "@/pages/CrmList";
import AuditLogs from "@/pages/AuditLogs";
import Simulator from "@/pages/Simulator";
import { Sidebar } from "@/components/Sidebar";

function Router() {
  return (
    <div className="flex h-screen overflow-hidden bg-background font-sans text-foreground">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-background/50 p-8">
        <div className="mx-auto max-w-7xl">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/crm" component={CrmList} />
            <Route path="/logs" component={AuditLogs} />
            <Route path="/simulator" component={Simulator} />
            <Route component={NotFound} />
          </Switch>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
