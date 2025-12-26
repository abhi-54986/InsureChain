import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";

import Login from "@/pages/login";
import Register from "@/pages/register";
import PolicyholderDashboard from "@/pages/policyholder-dashboard";
import AgentDashboard from "@/pages/agent-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import NewClaim from "@/pages/new-claim";
import ClaimsList from "@/pages/claims-list";
import ClaimDetail from "@/pages/claim-detail";
import Policies from "@/pages/policies";
import BlockchainLedger from "@/pages/blockchain-ledger";
import UsersManagement from "@/pages/users-management";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Redirect to="/login" />;
  }

  return <>{children}</>;
}

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Policyholder Routes */}
      <Route path="/dashboard">
        <ProtectedRoute allowedRoles={["policyholder"]}>
          <AuthenticatedLayout>
            <PolicyholderDashboard />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/claims/new">
        <ProtectedRoute allowedRoles={["policyholder"]}>
          <AuthenticatedLayout>
            <NewClaim />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/claims/:id">
        <ProtectedRoute allowedRoles={["policyholder"]}>
          <AuthenticatedLayout>
            <ClaimDetail />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/claims">
        <ProtectedRoute allowedRoles={["policyholder"]}>
          <AuthenticatedLayout>
            <ClaimsList />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/policies">
        <ProtectedRoute allowedRoles={["policyholder"]}>
          <AuthenticatedLayout>
            <Policies />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/blockchain">
        <ProtectedRoute allowedRoles={["policyholder"]}>
          <AuthenticatedLayout>
            <BlockchainLedger />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>

      {/* Agent Routes */}
      <Route path="/agent">
        <ProtectedRoute allowedRoles={["agent"]}>
          <AuthenticatedLayout>
            <AgentDashboard />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/agent/claims">
        <ProtectedRoute allowedRoles={["agent"]}>
          <AuthenticatedLayout>
            <ClaimsList />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/agent/claims/:id">
        <ProtectedRoute allowedRoles={["agent"]}>
          <AuthenticatedLayout>
            <ClaimDetail />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/agent/blockchain">
        <ProtectedRoute allowedRoles={["agent"]}>
          <AuthenticatedLayout>
            <BlockchainLedger />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>

      {/* Admin Routes */}
      <Route path="/admin">
        <ProtectedRoute allowedRoles={["admin"]}>
          <AuthenticatedLayout>
            <AdminDashboard />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin/claims">
        <ProtectedRoute allowedRoles={["admin"]}>
          <AuthenticatedLayout>
            <ClaimsList />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin/users">
        <ProtectedRoute allowedRoles={["admin"]}>
          <AuthenticatedLayout>
            <UsersManagement />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin/analytics">
        <ProtectedRoute allowedRoles={["admin"]}>
          <AuthenticatedLayout>
            <AdminDashboard />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin/blockchain">
        <ProtectedRoute allowedRoles={["admin"]}>
          <AuthenticatedLayout>
            <BlockchainLedger />
          </AuthenticatedLayout>
        </ProtectedRoute>
      </Route>

      {/* Default redirect */}
      <Route path="/">
        <Redirect to="/register" />
      </Route>

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider defaultTheme="light">
          <AuthProvider>
            <Router />
          </AuthProvider>
          <Toaster />
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
