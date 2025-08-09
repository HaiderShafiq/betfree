import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navigation from "@/components/Navigation";
import Sidebar from "@/components/Sidebar";
import LoginPage from "@/pages/login";
import HomePage from "@/pages/home";
import MotivationPage from "@/pages/motivation";
import UrgeTrackerPage from "@/pages/urge-tracker";
import AccountabilityPage from "@/pages/accountability";
import SettingsPage from "@/pages/settings";
import NotFound from "@/pages/not-found";

function AppContent() {
  const { data: userData, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!userData?.user) {
    return <LoginPage />;
  }

  return (
    <div className="pb-20 md:pb-0">
      <Sidebar />
      <main className="md:ml-64 min-h-screen bg-gray-50">
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/motivation" component={MotivationPage} />
          <Route path="/urge-tracker" component={UrgeTrackerPage} />
          <Route path="/accountability" component={AccountabilityPage} />
          <Route path="/settings" component={SettingsPage} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Navigation />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
