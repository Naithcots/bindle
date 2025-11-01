import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { trpc } from "@/lib/singletons";
import { useAuth } from "../../../providers/auth/auth-context";

export const Route = createFileRoute("/_auth/conversations/$conversationId")({
  loader: async ({
    params: { conversationId },
    context: { queryClient, trpc },
  }) => {
    queryClient.ensureQueryData(
      trpc.conversations.get.queryOptions(conversationId),
    );
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { conversationId } = Route.useParams();
  const { user } = useAuth();
  const { data } = useSuspenseQuery(
    trpc.conversations.get.queryOptions(conversationId),
  );

  const name =
    data.type === "GROUP"
      ? data.name
      : (data.participants.find((p) => p.id !== user?.id)?.profile?.nickname ??
        "Unknown user");

  return (
    <div className="flex h-full flex-col">
      <section className="flex items-center justify-between bg-base-200 px-4 py-3">
        <h3 className="font-semibold text-lg">{name}</h3>
      </section>
      <Outlet />
    </div>
  );
}
