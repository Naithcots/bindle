import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { trpcQuery } from "../../../../../../lib/trpc";
import FriendCard from "./FriendCard";

export default function PendingFriends() {
  const queryClient = useQueryClient();
  const pendingFriendsQuery = useQuery(
    trpcQuery.auth.pendingFriendRequests.queryOptions(),
  );

  const cancelRequestMutation = useMutation(
    trpcQuery.users.cancelFriendRequest.mutationOptions({
      onSuccess: () => {
        pendingFriendsQuery.refetch();
      },
    }),
  );
  const acceptRequestMutation = useMutation(
    trpcQuery.users.acceptFriendRequest.mutationOptions({
      onSuccess: () => {
        pendingFriendsQuery.refetch();
        queryClient.invalidateQueries({
          queryKey: trpcQuery.auth.friends.queryKey(),
        });
      },
    }),
  );
  const rejectRequestMutation = useMutation(
    trpcQuery.users.rejectFriendRequest.mutationOptions({
      onSuccess: () => {
        pendingFriendsQuery.refetch();
      },
    }),
  );

  return (
    <section className="mt-4">
      <h3 className="text-xl font-semibold">Pending Requests</h3>
      <section>
        <h4 className="mt-2 font-semibold">Received Requests</h4>
        {pendingFriendsQuery.data?.received.length === 0 && (
          <p>No received requests found.</p>
        )}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
          {pendingFriendsQuery.data?.received.map((profile) => (
            <FriendCard
              nickname={profile.nickname}
              avatarUrl={profile.avatarUrl}
              key={profile.id}
            >
              <button
                disabled={
                  acceptRequestMutation.isPending ||
                  rejectRequestMutation.isPending
                }
                onClick={() =>
                  acceptRequestMutation.mutate({ senderId: profile.userId })
                }
                className="d-btn d-btn-accent w-full"
              >
                Accept
              </button>
              <button
                disabled={
                  rejectRequestMutation.isPending ||
                  acceptRequestMutation.isPending
                }
                onClick={() =>
                  rejectRequestMutation.mutate({ senderId: profile.userId })
                }
                className="d-btn d-btn-error w-full"
              >
                Reject
              </button>
            </FriendCard>
          ))}
        </div>
      </section>
      <section>
        <h4 className="mt-2 font-semibold">Sent Requests</h4>
        {pendingFriendsQuery.data?.sent.length === 0 && (
          <p>No sent requests found.</p>
        )}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
          {pendingFriendsQuery.data?.sent.map((profile) => (
            <FriendCard
              nickname={profile.nickname}
              avatarUrl={profile.avatarUrl}
              key={profile.id}
            >
              <button
                disabled={cancelRequestMutation.isPending}
                onClick={() =>
                  cancelRequestMutation.mutate({ userId: profile.userId })
                }
                className="d-btn d-btn-error w-full"
              >
                Cancel Request
              </button>
            </FriendCard>
          ))}
        </div>
      </section>
    </section>
  );
}
