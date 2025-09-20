import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth, type AuthUser } from "../../providers/auth/auth-context";

export const Route = createFileRoute("/_auth/")({
  component: RouteComponent,
});

function RouteComponent() {
  const auth = useAuth();
  const user = auth.user as AuthUser;

  return (
    <main className="p-3">
      {user.serverCount === 0 ? (
        <article>
          <h2 className="mb-1 text-center text-2xl">
            Hello, {user.profile.nickname}!
          </h2>
          <p className="text-center">
            You are not a member of any servers yet.
            <br />
            Join or create a server to get started. Servers are where you can
            connect with others and share content.
          </p>
          <div className="my-5 flex flex-col items-center">
            <Link
              to="/actions/servers"
              className="d-btn d-btn-primary w-full max-w-48"
            >
              Browse Servers
            </Link>
            <div className="d-divider">OR</div>
            <Link
              disabled
              to="/actions/friends"
              className="d-btn d-btn-accent w-full max-w-48"
            >
              Find Friends
            </Link>
          </div>
        </article>
      ) : (
        <div>Server List</div>
      )}
    </main>
  );
}
