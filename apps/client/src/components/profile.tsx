import { Link } from "@tanstack/react-router";
import { CogIcon } from "lucide-react";
import { useAuth } from "../providers/auth/auth-context";
import Avatar from "./avatar";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="m-2 flex items-center rounded-box border border-base-100 bg-base-300 p-3">
      <div className="grow">
        <Avatar text={user?.nickname || "User"} src={user?.avatarUrl || null} />
        <span className="ml-2 font-semibold">{user?.nickname || "User"}</span>
      </div>
      <Link
        to="/settings"
        className="d-btn d-btn-square bg-base-100 hover:bg-base-200"
      >
        <CogIcon />
      </Link>
    </div>
  );
}
