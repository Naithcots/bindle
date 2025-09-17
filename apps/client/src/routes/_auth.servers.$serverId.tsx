import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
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
    <div className="flex h-full flex-col">
      <article className="bg-base-200 border-b-base-100 border-b p-3">
        <h3 className="text-lg font-bold">
          {data?.name} <span className="font-normal">({data?.id})</span>
        </h3>
      </article>
      <Outlet />
    </div>
  );
}
