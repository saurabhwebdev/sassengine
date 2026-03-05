import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { useEffect } from "react";
import { router } from "./router";
import { useAuthStore } from "./stores/authStore";
import { useOrgStore } from "./stores/orgStore";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

function AppInit() {
  const { token, isAuthenticated, fetchUser } = useAuthStore();
  const { fetchOrganizations } = useOrgStore();

  useEffect(() => {
    if (token) {
      fetchUser();
    }
  }, [token, fetchUser]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrganizations();
    }
  }, [isAuthenticated, fetchOrganizations]);

  return null;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInit />
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        toastOptions={{
          className:
            "!bg-[hsl(var(--card))] !text-[hsl(var(--card-foreground))] !border !border-[hsl(var(--border))]",
        }}
      />
    </QueryClientProvider>
  );
}

export default App;
