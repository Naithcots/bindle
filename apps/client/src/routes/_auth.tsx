import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth")({
  beforeLoad: ({ context }) => {
    if (!context.auth.user) {
      throw redirect({ to: "/account" });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_auth"!</div>;
}
