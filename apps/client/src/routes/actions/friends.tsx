import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/actions/friends")({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/actions/friends"!</div>;
}
