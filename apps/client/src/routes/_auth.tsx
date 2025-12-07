import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { SocketProvider } from "@/providers/socket/socket-provider";
import Aside from "../components/aside";
import DrawerMobile from "../components/drawer";
import Profile from "../components/profile";
import Sidenav from "../components/sidenav/sidenav";

export const Route = createFileRoute("/_auth")({
  beforeLoad: ({ context }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({ to: "/account" });
    }
  },
  loader: async ({ context: { queryClient } }) => {
    // await Promise.all([
    //   queryClient.ensureQueryData(trpc.auth.servers.queryOptions()),
    //   queryClient.ensureQueryData(trpc.auth.conversations.queryOptions()),
    //   queryClient.ensureQueryData(
    //     trpc.servers.list.queryOptions({ joined: true }),
    //   ),
    // ]);
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <SocketProvider>
      <DrawerMobile />
      <div className="hidden h-full md:flex">
        <article className="flex min-w-xs flex-1 flex-col bg-base-200 text-base-content">
          <section className="flex grow">
            <Sidenav />
            <Aside />
          </section>
          <Profile />
        </article>
        <main className="w-full flex-4 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </SocketProvider>
  );
}
