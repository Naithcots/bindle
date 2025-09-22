import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import Aside from "../components/aside";
import Header from "../components/header";
import Profile from "../components/profile";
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
  onError: () => {
    throw redirect({ to: "/account" });
  },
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
            <div className="bg-base-300 text-base-content flex h-full w-4/5 flex-col">
              <div className="flex grow">
                <Sidenav />
                <Aside />
              </div>
              <Profile />
            </div>
          </div>
        </div>
      </div>
      <div className="hidden h-full md:flex">
        <article className="bg-base-200 text-base-content flex min-w-xs flex-1 flex-col">
          <section className="flex grow">
            <Sidenav />
            <Aside />
          </section>
          <Profile />
        </article>
        <main className="w-full flex-4">
          <Outlet />
        </main>
      </div>
    </>
  );
}
