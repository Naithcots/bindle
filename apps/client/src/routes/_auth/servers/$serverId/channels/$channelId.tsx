import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { FileTextIcon, MessageSquareTextIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { trpcQuery } from "../../../../../../lib/trpc";
import MembersPanel from "./-components/MembersPanel";
import RemoveChannelButton from "./-components/RemoveChannelButton";
import UpdateChannelButton from "./-components/UpdateChannelButton";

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
  const { data: channel } = useSuspenseQuery(
    trpcQuery.channels.get.queryOptions(channelId),
  );

  const [showMembers, setShowMembers] = useState(false);
  const toggleShowMembers = () => setShowMembers((prev) => !prev);

  return (
    <article className="flex h-full flex-col">
      <section className="flex items-center justify-between px-4 py-3">
        <h3 className="text-lg font-semibold">{channel.name}</h3>
        <div className="space-x-2">
          <button
            type="button"
            onClick={toggleShowMembers}
            className="d-btn d-btn-primary d-btn-square d-btn-sm"
          >
            <UsersIcon size={18} />
          </button>
          <UpdateChannelButton
            serverId={serverId}
            channelId={channelId}
            channelName={channel.name}
          />
          <RemoveChannelButton
            serverId={serverId}
            channelId={channelId}
            channelName={channel.name}
          />
        </div>
      </section>
      <div className="relative flex grow overflow-hidden">
        <div className="flex grow flex-col">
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
        </div>
        <MembersPanel showMembers={showMembers} />
      </div>
    </article>
  );
}
