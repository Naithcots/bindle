import { createFileRoute } from "@tanstack/react-router";
import { useAuth, type AuthUser } from "../../providers/auth/auth-context";
import Dashboard from "./-components/dashboard";
import NoServers from "./-components/no-servers";

export const Route = createFileRoute("/_auth/")({
  component: RouteComponent,
  loader: async ({ context: { queryClient, trpc } }) => {
    queryClient.ensureQueryData(
      trpc.servers.list.queryOptions({ joined: undefined }),
    );
  },
});

function RouteComponent() {
  const auth = useAuth();
  const user = auth.user as AuthUser;

  return (
    <main className="p-4">
      <h2 className="text-3xl font-bold">Hello, {user.profile.nickname}!</h2>
      {user.serverCount === 0 ? <NoServers /> : <Dashboard />}
    </main>
  );
}
