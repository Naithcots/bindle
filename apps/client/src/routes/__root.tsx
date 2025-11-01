import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import type { queryClient, trpc } from "@/lib/singletons";
import type { AuthContext } from "../providers/auth/auth-context";

interface RootContext {
  trpc: typeof trpc;
  queryClient: typeof queryClient;
  auth: AuthContext;
}

const RootLayout = () => (
  <>
    <Outlet />
    <TanStackRouterDevtools />
    <ReactQueryDevtools />
  </>
);
export const Route = createRootRouteWithContext<RootContext>()({
  component: RootLayout,
});
