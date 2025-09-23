import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth/actions/friends")({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/actions/friends"!</div>;
}
