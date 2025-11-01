import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { trpc } from "@/lib/singletons";
import FriendCard from "./FriendCard";

export default function FriendList() {
  const navigate = useNavigate();
  const friendsQuery = useQuery(trpc.auth.friends.queryOptions());

  const directMessageMutation = useMutation(
    trpc.conversations.upsertDirect.mutationOptions({
      onSuccess: (data) => {
        navigate({
          to: "/conversations/$conversationId",
          params: { conversationId: data.id },
        });
      },
    }),
  );

  const removeFriendMutation = useMutation(
    trpc.users.removeFriend.mutationOptions({
      onSuccess: () => {
        friendsQuery.refetch();
      },
    }),
  );

  return (
    <section className="mt-4">
      <h3 className="font-semibold text-xl">Friend List</h3>
      {friendsQuery.data?.length === 0 && <p>No Friends added yet.</p>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
        {friendsQuery.data?.map((profile) => (
          <FriendCard
            nickname={profile.nickname}
            avatarUrl={null}
            key={profile.id}
          >
            <button
              type="button"
              disabled={directMessageMutation.isPending}
              onClick={() =>
                directMessageMutation.mutate({
                  recipientUserId: profile.userId,
                })
              }
              className="d-btn d-btn-accent w-full"
            >
              Message
            </button>
            <button
              type="button"
              disabled={removeFriendMutation.isPending}
              onClick={() =>
                removeFriendMutation.mutate({ userId: profile.userId })
              }
              className="d-btn d-btn-error w-full"
            >
              Remove
            </button>
          </FriendCard>
        ))}
      </div>
    </section>
  );
}
