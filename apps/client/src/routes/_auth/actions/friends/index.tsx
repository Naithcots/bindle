import { createFileRoute } from "@tanstack/react-router";
import FriendList from "./-components/FriendList";
import FriendSearch from "./-components/FriendSearch";
import PendingFriends from "./-components/PendingFriends";

export const Route = createFileRoute("/_auth/actions/friends/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <article className="h-full overflow-y-auto p-4">
      <h2 className="text-2xl font-bold">Friends</h2>
      <p className="mt-2">Manage your friends here.</p>
      <FriendList />
      <PendingFriends />
      <FriendSearch />
    </article>
  );
}
