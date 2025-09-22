import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth/settings/profile")({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_auth/settings/profile"!</div>;
}
