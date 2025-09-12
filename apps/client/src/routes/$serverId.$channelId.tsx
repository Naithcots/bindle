import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/$serverId/$channelId")({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/$serverId/$channelId"!</div>;
}
