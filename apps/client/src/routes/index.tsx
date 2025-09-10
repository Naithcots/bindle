import { createFileRoute, Link } from "@tanstack/react-router";
import { HouseIcon, SearchIcon } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <aside className="flex">
      <div className="bg-base-300 text-base-content border-base-300 rounded-box my-2 flex flex-col border p-2">
        <ul className="d-menu d-menu-lg w-full p-0 font-semibold">
          <li className="d-menu-item">
            <Link to="/">
              <HouseIcon className="mr-1 h-5 w-5" />
              Home
            </Link>
          </li>
          <li className="d-menu-item">
            <Link to="/">
              <SearchIcon className="mr-1 h-5 w-5" />
              Search
            </Link>
          </li>
        </ul>
        <div className="d-divider my-1" />
        <section className="flex flex-col overflow-y-hidden">
          <h2 className="mb-3 text-xs font-semibold uppercase opacity-75">
            direct messages
          </h2>
          <div className="flex flex-col gap-y-2 overflow-y-auto px-2">
            {[...Array(10)].map((_, i) => (
              <DirectMessage key={i} />
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
}

function DirectMessage() {
  return (
    <article className="bg-base-100 rounded-box flex items-center gap-x-3 p-2 pr-3">
      <div className="d-avatar d-avatar-placeholder">
        <div className="bg-accent text-accent-content h-10 w-10 rounded-full">
          <span>PL</span>
        </div>
      </div>
      <div>
        <h3 className="font-semibold">Placeholder</h3>
        <p className="line-clamp-1 text-sm whitespace-nowrap opacity-75">
          This is a placeholder message content.
        </p>
      </div>
    </article>
  );
}
