import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Animals from "@/pages/animals";
import AnimalDetail from "@/pages/animal-detail";
import Treatments from "@/pages/treatments";
import Drugs from "@/pages/drugs";
import ResidueMonitor from "@/pages/residue-monitor";
import Compliance from "@/pages/compliance";
import NotFound from "@/pages/not-found";

function AppRouter() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-cow text-primary-foreground text-2xl animate-pulse"></i>
          </div>
          <p className="text-muted-foreground">Loading FarmGuard Pro...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/animals/:id" component={AnimalDetail} />
      <Route path="/animals" component={Animals} />
      <Route path="/treatments" component={Treatments} />
      <Route path="/drugs" component={Drugs} />
      <Route path="/residue" component={ResidueMonitor} />
      <Route path="/compliance" component={Compliance} />
      <Route path="/">
        {user ? <Redirect to="/dashboard" /> : <Redirect to="/login" />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <AppRouter />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
