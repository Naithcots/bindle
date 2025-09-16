import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { trpc, trpcQuery } from "../../lib/trpc";

export const Route = createFileRoute("/_auth/servers/$serverId")({
  beforeLoad: ({ params: { serverId } }) => {
    trpc.servers.get.query(serverId).catch(() => {
      throw redirect({ to: "/" });
    });
  },
  loader: ({ context: { queryClient, trpc }, params: { serverId } }) => {
    queryClient.ensureQueryData(trpc.servers.get.queryOptions(serverId));
    queryClient.ensureQueryData(
      trpc.servers.channelList.queryOptions({ serverId }),
    );
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { serverId } = Route.useParams();
  const { data } = useQuery(trpcQuery.servers.get.queryOptions(serverId));
  return (
    <main>
      <h2 className="mb-3 text-2xl font-bold">{data?.name}</h2>
      <p>Server ID: {data?.id}</p>
    </main>
  );
}
