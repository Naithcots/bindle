import { QueryClientProvider } from "@tanstack/react-query";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import DefaultError from "./components/default/error";
import DefaultPending from "./components/default/pending";
import "./globals.css";
import { queryClient, trpc } from "./lib/singletons";
import { useAuth } from "./providers/auth/auth-context";
import { AuthProvider } from "./providers/auth/auth-provider";
import { WebsocketProvider } from "./providers/websocket/websocket-provider";
import { routeTree } from "./routeTree.gen";

const router = createRouter({
  routeTree,
  scrollRestoration: true,
  defaultPreload: "intent",
  context: {
    trpc,
    queryClient,
    auth: { user: null, signIn: () => {}, signOut: async () => {} },
  },
  defaultPendingComponent: DefaultPending,
  defaultErrorComponent: DefaultError,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export const App = () => {
  const auth = useAuth();
  return (
    <WebsocketProvider url={import.meta.env.VITE_WS_URL}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} context={{ auth }} />
      </QueryClientProvider>
    </WebsocketProvider>
  );
};

const rootElement = document.getElementById("root") as HTMLElement;
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </StrictMode>,
  );
}
