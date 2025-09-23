import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { FileTextIcon, MessageSquareTextIcon } from "lucide-react";

export const Route = createFileRoute(
  "/_auth/servers/$serverId/channels/$channelId",
)({
  loader: async ({ context: { queryClient, trpc }, params: { channelId } }) => {
    await queryClient.ensureQueryData(
      trpc.channels.get.queryOptions(channelId),
    );
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { serverId, channelId } = Route.useParams();

  return (
    <article className="flex h-full flex-col">
      <section>
        <div role="tablist" className="d-tabs d-tabs-box d-tabs-lg">
          <Link
            to="/servers/$serverId/channels/$channelId/chat"
            params={{ serverId, channelId }}
            role="tab"
            className="d-tab"
            activeProps={{ className: "d-tab-active" }}
          >
            <MessageSquareTextIcon size={20} className="mr-2" />
            Chat
          </Link>
          <Link
            to="/servers/$serverId/channels/$channelId/posts"
            params={{ serverId, channelId }}
            role="tab"
            className="d-tab"
            activeProps={{ className: "d-tab-active" }}
          >
            <FileTextIcon size={20} className="mr-2" />
            Posts
          </Link>
        </div>
      </section>
      <section className="flex grow flex-col overflow-y-hidden">
        <Outlet />
      </section>
    </article>
  );
}
