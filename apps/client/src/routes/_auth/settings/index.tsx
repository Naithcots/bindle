import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogOutIcon, UserRoundCogIcon, WrenchIcon } from "lucide-react";
import { useAuth } from "../../../providers/auth/auth-context";

export const Route = createFileRoute("/_auth/settings/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <main className="m-4">
      <h2 className="text-2xl font-bold">Settings</h2>
      <ul className="my-4 space-y-2 md:max-w-sm">
        <li>
          <Link
            to="/settings/profile"
            className="d-btn d-btn-lg w-full justify-start"
          >
            <UserRoundCogIcon className="mr-2" />
            Profile
          </Link>
        </li>
        <li>
          <Link
            to="/settings/account"
            className="d-btn d-btn-lg w-full justify-start"
          >
            <WrenchIcon className="mr-2" />
            Account
          </Link>
        </li>
        <li>
          <button
            type="button"
            onClick={() => {
              signOut();
              navigate({ to: "/account" });
            }}
            className="d-btn d-btn-error d-btn-lg w-full justify-start"
          >
            <LogOutIcon className="mr-2" />
            Sign out
          </button>
        </li>
      </ul>
    </main>
  );
}
