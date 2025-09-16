import { LogOutIcon } from "lucide-react";
import { useAuth } from "../providers/auth/auth-context";

export default function Header() {
  const { signOut } = useAuth();

  return (
    <header className="d-navbar bg-base-200 justify-between shadow-sm">
      <div>
        <label
          htmlFor="drawer"
          aria-label="open sidebar"
          className="d-btn d-btn-circle d-btn-ghost"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="inline-block h-5 w-5 stroke-current"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 6h16M4 12h16M4 18h16"
            ></path>
          </svg>
        </label>
      </div>
      <div>
        <button onClick={signOut} className="d-btn d-btn-square d-btn-error">
          <span className="sr-only">Sign out</span>
          <LogOutIcon />
        </button>
      </div>
    </header>
  );
}
