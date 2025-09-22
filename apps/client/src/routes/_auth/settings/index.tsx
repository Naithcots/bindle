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
            className="bg-base-300 rounded-box block w-full p-4 text-lg font-semibold"
          >
            <UserRoundCogIcon className="mr-2 inline align-middle" />
            Profile
          </Link>
        </li>
        <li>
          <Link
            to="/settings/account"
            className="bg-base-300 rounded-box block w-full p-4 text-lg font-semibold"
          >
            <WrenchIcon className="mr-2 inline align-middle" />
            Account
          </Link>
        </li>
        <li>
          <button
            onClick={() => {
              signOut();
              navigate({ to: "/account" });
            }}
            className="bg-error text-error-content rounded-box block w-full cursor-pointer p-4 text-left text-lg font-semibold"
          >
            <LogOutIcon className="mr-2 inline align-middle" />
            Sign out
          </button>
        </li>
      </ul>
    </main>
  );
}
