import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { trpcQuery } from "../../../../lib/trpc";
import Avatar from "../../../components/avatar";
import useDebounce from "../../../hooks/useDebounce";

export const Route = createFileRoute("/_auth/actions/friends")({
  component: RouteComponent,
});

function RouteComponent() {
  const [input, setInput] = useState("");
  const debouncedInput = useDebounce({ value: input, delay: 500 });

  const searchProfilesQuery = useQuery(
    trpcQuery.users.searchProfiles.queryOptions(
      { nickname: debouncedInput },
      {
        enabled: debouncedInput.trim().length > 0,
      },
    ),
  );

  const requestFriendMutation = useMutation(
    trpcQuery.users.sendFriendRequest.mutationOptions({
      onSuccess: () => {
        searchProfilesQuery.refetch();
      },
    }),
  );

  return (
    <main className="p-4">
      <article>
        <h2 className="text-2xl font-bold">Friends</h2>
        <p className="mt-2">Manage your friends here.</p>
        <section className="mt-4">
          <h3 className="text-xl font-semibold">Friend List</h3>
          <p>No Friends added yet.</p>
        </section>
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
            <button className="d-btn d-btn-primary">Search</button>
          </span>
          <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
            {searchProfilesQuery.isLoading && (
              <div className="d-loading d-loading-spinner" />
            )}
            {searchProfilesQuery.data?.length === 0 && (
              <p>No matched profiles found.</p>
            )}
            {searchProfilesQuery.data?.map((profile) => (
              <div
                key={profile.id}
                className="d-card d-card-xs bg-base-200 p-2"
              >
                <div className="d-card-body">
                  <Avatar
                    name={profile.nickname}
                    src={profile.avatarUrl}
                    size="lg"
                    className="mx-auto"
                  />
                  <p className="text-center font-semibold">
                    {profile.nickname}
                  </p>
                </div>
                <div className="d-card-actions">
                  <button
                    disabled={
                      profile.meta.friends !== null ||
                      requestFriendMutation.isPending
                    }
                    onClick={() =>
                      requestFriendMutation.mutate({ userId: profile.userId })
                    }
                    className="d-btn d-btn-primary w-full"
                  >
                    {profile.meta.friends !== null ? "Pending" : "Add"}
                  </button>
                </div>
              </div>
            ))}
            {/* {[...Array(10)].map((_, idx) => (
              <div key={idx} className="d-card d-card-xs bg-base-200 p-2">
                <div className="d-card-body">
                  <Avatar
                    name={"Placeholder"}
                    src={null}
                    size="lg"
                    className="mx-auto"
                  />
                  <p className="text-center font-semibold">Placeholder</p>
                </div>
                <div className="d-card-actions">
                  <button className="d-btn d-btn-primary w-full">Add</button>
                </div>
              </div>
            ))} */}
          </div>
        </section>
      </article>
    </main>
  );
}
