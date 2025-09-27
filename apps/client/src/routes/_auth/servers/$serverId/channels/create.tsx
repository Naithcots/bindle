import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { TriangleAlertIcon } from "lucide-react";
import { useState } from "react";
import { trpcQuery } from "../../../../../../lib/trpc";

export const Route = createFileRoute(
  "/_auth/servers/$serverId/channels/create",
)({
  loader: ({ params: { serverId }, context: { queryClient, trpc } }) => {
    queryClient.ensureQueryData(trpc.servers.get.queryOptions(serverId));
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { serverId } = Route.useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(
    trpcQuery.servers.get.queryOptions(serverId),
  );
  const { error, isPending, mutate } = useMutation(
    trpcQuery.channels.create.mutationOptions({
      onSuccess: ({ id }) => {
        queryClient.invalidateQueries({
          queryKey: trpcQuery.servers.channelList.queryKey({ serverId }),
        });
        router.invalidate();
        router.navigate({
          to: "/servers/$serverId/channels/$channelId",
          params: { serverId, channelId: id },
        });
      },
    }),
  );

  const [channelNameInput, setChannelNameInput] = useState("");

  return (
    <main className="p-4">
      <article>
        <h2 className="text-xl font-semibold">
          Create channel for {data.name}
        </h2>
        <form
          className="mt-3"
          onSubmit={(e) => {
            e.preventDefault();
            mutate({ serverId, name: channelNameInput });
          }}
        >
          <fieldset className="d-fieldset">
            <legend className="d-fieldset-legend">Channel name</legend>
            <input
              type="text"
              required
              minLength={2}
              maxLength={24}
              disabled={isPending}
              placeholder="Channel name"
              value={channelNameInput}
              onChange={(e) => setChannelNameInput(e.target.value)}
              className="d-input"
            />
            <p className="d-label">
              You can change it anytime in the settings.
            </p>
          </fieldset>
          <button
            type="submit"
            disabled={isPending}
            className="d-btn d-btn-primary mt-2 w-full md:max-w-xs"
          >
            {isPending ? (
              <span className="d-loading d-loading-spinner" />
            ) : (
              "Create"
            )}
          </button>
        </form>
        {error && (
          <div className="d-alert d-alert-error mt-4">
            <TriangleAlertIcon />
            {error && <p>{error.message}</p>}
          </div>
        )}
      </article>
    </main>
  );
}
