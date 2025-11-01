import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "../../providers/auth/auth-context";
import Dashboard from "./-components/dashboard";
import NoServers from "./-components/no-servers";

export const Route = createFileRoute("/_auth/")({
  component: RouteComponent,
  loader: async ({ context: { queryClient, trpc } }) => {
    queryClient.ensureQueryData(
      trpc.servers.list.queryOptions({ joined: true }),
    );
  },
});

function RouteComponent() {
  const { user } = useAuth();

  return (
    <main className="flex h-full flex-col p-4">
      <h2 className="font-bold text-3xl">Hello, {user?.nickname || "User"}!</h2>
      {user?.serverCount === 0 ? <NoServers /> : <Dashboard />}
    </main>
  );
}
