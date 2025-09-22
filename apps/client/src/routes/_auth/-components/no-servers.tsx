import { Link } from "@tanstack/react-router";

export default function NoServers() {
  return (
    <section>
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
    </section>
  );
}
