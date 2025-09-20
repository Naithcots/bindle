import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_auth/servers/$serverId/channels/$channelId/",
)({
  beforeLoad: ({ params: { serverId, channelId } }) => {
    throw redirect({
      to: "/servers/$serverId/channels/$channelId/chat",
      params: { serverId, channelId },
    });
  },
});
