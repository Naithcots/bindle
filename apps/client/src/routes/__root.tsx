import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import type { queryClient, trpcQuery } from "../../lib/trpc";
import Aside from "../components/aside";
import Header from "../components/header";
import Sidenav from "../components/sidenav/sidenav";
import type { AuthContext } from "../providers/auth/auth-context";

interface RootContext {
  trpc: typeof trpcQuery;
  queryClient: typeof queryClient;
  auth: AuthContext;
}

const RootLayout = () => (
  <>
    <div className="h-full md:hidden">
      <div className="d-drawer h-full">
        <input id="drawer" type="checkbox" className="d-drawer-toggle" />
        <div className="d-drawer-content flex w-full flex-col">
          <Header />
          <div className="grow">
            <Outlet />
          </div>
        </div>
        <div className="d-drawer-side">
          <label
            htmlFor="drawer"
            aria-label="close sidebar"
            className="d-drawer-overlay"
          ></label>
          <div className="flex h-full w-4/5">
            <Sidenav />
            <Aside />
          </div>
        </div>
      </div>
    </div>
    <div className="hidden h-full md:flex">
      <Sidenav />
      <Aside />
      <div className="grow">
        <Outlet />
      </div>
    </div>
    <TanStackRouterDevtools />
  </>
);
export const Route = createRootRouteWithContext<RootContext>()({
  component: RootLayout,
});
