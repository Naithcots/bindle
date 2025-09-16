import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import type { queryClient, trpcQuery } from "../../lib/trpc";
import type { AuthContext } from "../providers/auth/auth-context";

interface RootContext {
  trpc: typeof trpcQuery;
  queryClient: typeof queryClient;
  auth: AuthContext;
}

const RootLayout = () => (
  <>
    <Outlet />
    <TanStackRouterDevtools />
  </>
);
export const Route = createRootRouteWithContext<RootContext>()({
  component: RootLayout,
});
