import { toggleAppDrawer } from "./drawer/lib";

export default function Header() {
  return (
    <header className="d-navbar min-h-14 bg-base-200 p-4 shadow-sm">
      <button type="button" onClick={toggleAppDrawer}>
        <svg
          role="img"
          aria-label="Toggle Drawer"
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
      </button>
    </header>
  );
}
