import { createFileRoute, redirect } from "@tanstack/react-router";
import { trpcClient } from "@/lib/singletons";

export const Route = createFileRoute("/_auth/servers/$serverId")({
  beforeLoad: async ({ params: { serverId } }) => {
    try {
      await trpcClient.servers.get.query(serverId);
    } catch {
      throw redirect({ to: "/" });
    }
  },
  loader: async ({ params: { serverId }, context: { queryClient, trpc } }) => {
    await Promise.all([
      queryClient.ensureQueryData(trpc.servers.get.queryOptions(serverId)),
      queryClient.ensureQueryData(
        trpc.servers.channelList.queryOptions({ serverId }),
      ),
    ]);
  },
});
