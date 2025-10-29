import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { trpcQuery } from "../../../../../../lib/trpc";
import useDebounce from "../../../../../hooks/useDebounce";
import FriendCard from "./FriendCard";

export default function FriendSearch() {
  const [input, setInput] = useState("");
  const queryClient = useQueryClient();
  const debouncedInput = useDebounce({ value: input, delay: 500 });

  const searchProfilesQuery = useQuery(
    trpcQuery.users.searchProfiles.queryOptions(
      { nickname: debouncedInput },
      {
        enabled: debouncedInput.trim().length > 0,
      },
    ),
  );

  const sendRequestMutation = useMutation(
    trpcQuery.users.sendFriendRequest.mutationOptions({
      onSuccess: () => {
        searchProfilesQuery.refetch();
      },
    }),
  );
  const acceptRequestMutation = useMutation(
    trpcQuery.users.acceptFriendRequest.mutationOptions({
      onSuccess: () => {
        searchProfilesQuery.refetch();
        queryClient.invalidateQueries({
          queryKey: trpcQuery.auth.pendingFriendRequests.queryKey(),
        });
        queryClient.invalidateQueries({
          queryKey: trpcQuery.auth.friends.queryKey(),
        });
      },
    }),
  );
  const rejectRequestMutation = useMutation(
    trpcQuery.users.rejectFriendRequest.mutationOptions({
      onSuccess: () => {
        searchProfilesQuery.refetch();
        queryClient.invalidateQueries({
          queryKey: trpcQuery.auth.pendingFriendRequests.queryKey(),
        });
      },
    }),
  );

  return (
    <section className="mt-4">
      <h3 className="text-xl font-semibold">Search for Friends</h3>
      <span className="flex items-center gap-x-2">
        <input
          type="text"
          placeholder="Search by nickname.."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="d-input mt-1"
        />
        <button type="button" className="d-btn d-btn-primary">
          Search
        </button>
      </span>
      <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
        {searchProfilesQuery.isLoading && (
          <div className="d-loading d-loading-spinner" />
        )}
        {searchProfilesQuery.data?.length === 0 && (
          <p>No matched profiles found.</p>
        )}
        {searchProfilesQuery.data?.map(({ meta, ...profile }) => (
          <FriendCard
            nickname={profile.nickname}
            avatarUrl={profile.avatarUrl}
            key={profile.id}
          >
            {meta.isFriend ? (
              <button type="button" disabled className="d-btn w-full">
                Already Friends
              </button>
            ) : meta.requestReceived ? (
              <>
                <button
                  type="button"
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
                  type="button"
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
              </>
            ) : meta.requestSent ? (
              <button type="button" disabled className="d-btn w-full">
                Pending
              </button>
            ) : (
              <button
                type="button"
                disabled={sendRequestMutation.isPending}
                onClick={() =>
                  sendRequestMutation.mutate({ userId: profile.userId })
                }
                className="d-btn d-btn-accent w-full"
              >
                Send Request
              </button>
            )}
          </FriendCard>
        ))}
      </div>
    </section>
  );
}
