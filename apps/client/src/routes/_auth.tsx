import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import Aside from "../components/aside";
import Header from "../components/header";
import Sidenav from "../components/sidenav/sidenav";

export const Route = createFileRoute("/_auth")({
  beforeLoad: ({ context }) => {
    if (!context.auth.user) {
      throw redirect({ to: "/account" });
    }
  },
  loader: ({ context: { queryClient, trpc } }) => {
    queryClient.ensureQueryData(trpc.auth.servers.queryOptions());
    queryClient.ensureQueryData(trpc.servers.list.queryOptions());
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <div className="h-full md:hidden">
        <div className="d-drawer h-full">
          <input id="drawer" type="checkbox" className="d-drawer-toggle" />
          <div className="d-drawer-content flex w-full flex-col">
            <Header />
            <main className="grow">
              <Outlet />
            </main>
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
        <main className="w-full">
          <Outlet />
        </main>
      </div>
    </>
  );
}
