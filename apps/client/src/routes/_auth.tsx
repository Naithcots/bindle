import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import Aside from "../components/aside";
import DrawerMobile from "../components/drawer";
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
    queryClient.ensureQueryData(
      trpc.servers.list.queryOptions({ joined: true }),
    );
  },
  component: RouteComponent,
  onError: () => {
    throw redirect({ to: "/account" });
  },
});

function RouteComponent() {
  return (
    <>
      <DrawerMobile />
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
