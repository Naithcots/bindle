import { createFileRoute, redirect } from "@tanstack/react-router";
import { type Outputs, trpcClient } from "@/lib/singletons";

export const Route = createFileRoute("/_auth/servers/$serverId/")({
  beforeLoad: async ({ params: { serverId } }) => {
    let server: Outputs["servers"]["get"];
    try {
      server = await trpcClient.servers.get.query(serverId);
    } catch {
      throw redirect({ to: "/" });
    }
    if (server.channels.length === 0) throw redirect({ to: "/" });
    throw redirect({
      to: "/servers/$serverId/channels/$channelId/chat",
      params: { serverId: server.id, channelId: server.channels[0].id },
    });
  },
});
