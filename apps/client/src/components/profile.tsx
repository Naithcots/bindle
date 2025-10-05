import { Link } from "@tanstack/react-router";
import { CogIcon } from "lucide-react";
import { useAuth } from "../providers/auth/auth-context";
import Avatar from "./avatar";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="rounded-box border-base-100 bg-base-300 m-2 flex items-center border p-3">
      <div className="grow">
        <Avatar
          name={user!.profile?.nickname}
          src={user!.profile?.avatar?.url}
        />
        <span className="ml-2 font-semibold">{user!.profile?.nickname}</span>
      </div>
      <Link
        to="/settings"
        className="d-btn bg-base-100 hover:bg-base-200 d-btn-square"
      >
        <CogIcon />
      </Link>
    </div>
  );
}
