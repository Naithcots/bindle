import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { CogIcon, HouseIcon, SearchIcon, UsersIcon } from "lucide-react";
import { trpcQuery } from "../../lib/trpc";
import { useAuth } from "../providers/auth/auth-context";
import { toggleAppDrawer } from "./drawer/lib";

export default function Aside() {
  const { serverId } = useParams({ strict: false });

  const mode = serverId ? "server" : "root";

  return (
    <aside className="flex grow">
      <div className="flex w-full flex-col p-3">
        {mode === "root" ? (
          <RootHeader />
        ) : (
          <ServerHeader serverId={serverId!} />
        )}
        <div className="d-divider my-1" />
        <section className="flex flex-col overflow-y-hidden">
          {mode === "root" ? (
            <RootContent />
          ) : (
            <ServerContent serverId={serverId!} />
          )}
        </section>
      </div>
    </aside>
  );
}

function RootHeader() {
  return (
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
      <li className="d-menu-item">
        <Link to="/actions/friends">
          <UsersIcon className="mr-1 h-5 w-5" />
          Friends
        </Link>
      </li>
    </ul>
  );
}

function ServerHeader({ serverId }: { serverId: string }) {
  const navigate = useNavigate();
  const { data } = useSuspenseQuery(
    trpcQuery.servers.get.queryOptions(serverId),
  );

  return (
    <div className="flex items-center justify-between">
      <h2 className="text-xl font-semibold">{data.name}</h2>
      <button
        onClick={() => {
          toggleAppDrawer();
          navigate({ to: "/servers/$serverId/settings", params: { serverId } });
        }}
        className="d-btn d-btn-square"
      >
        <CogIcon />
      </button>
    </div>
  );
}

function RootContent() {
  const { user } = useAuth();
  const { data } = useSuspenseQuery(
    trpcQuery.auth.conversations.queryOptions(),
  );

  const isEmpty = data.direct.length === 0 && data.group.length === 0;

  return (
    <>
      <h2 className="mb-3 text-xs font-semibold uppercase opacity-75">
        conversations
      </h2>
      <div className="space-y-2 overflow-y-auto">
        {isEmpty && <p className="text-center text-xs">Inbox is empty!</p>}
        {data.direct.map(({ id, name, participants }) => {
          const otherParticipant = participants.find((p) => p.id !== user?.id);
          return (
            <Link
              to="/conversations/$conversationId"
              params={{ conversationId: id }}
              activeProps={{ className: "bg-primary text-primary-content" }}
              className="bg-base-100 rounded-box block cursor-pointer px-3 py-2 font-semibold"
              key={id}
            >
              {name ?? otherParticipant?.profile?.nickname ?? "Unknown"}
            </Link>
          );
        })}
        {data.group.map(({ id, name }) => (
          <Link
            to="/conversations/$conversationId"
            params={{ conversationId: id }}
            activeProps={{ className: "bg-primary text-primary-content" }}
            className="bg-base-100 rounded-box block cursor-pointer px-3 py-2 font-semibold"
            key={id}
          >
            {name ?? "New Group"}
          </Link>
        ))}
      </div>
    </>
  );
}

function ServerContent({ serverId }: { serverId: string }) {
  const { data } = useSuspenseQuery(
    trpcQuery.servers.channelList.queryOptions({ serverId }),
  );

  return (
    <>
      <div className="mb-1 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase opacity-75">channels</h2>
        <Link
          to="/servers/$serverId/channels/create"
          onClick={toggleAppDrawer}
          params={{ serverId }}
          className="d-btn d-btn-circle d-btn-sm inline-block text-xl font-bold"
        >
          +
        </Link>
      </div>
      <div className="space-y-2 overflow-y-auto">
        {data.map(({ id, name }) => (
          <Link
            to="/servers/$serverId/channels/$channelId"
            onClick={toggleAppDrawer}
            activeProps={{ className: "bg-primary text-primary-content" }}
            params={{ serverId, channelId: id }}
            key={id}
            className="bg-base-100 rounded-box block cursor-pointer px-3 py-2 font-semibold"
          >
            # {name}
          </Link>
        ))}
      </div>
    </>
  );
}

// function DirectMessage() {
//   return (
//     <article className="bg-base-100 border-base-200 rounded-box flex items-center gap-x-3 border p-2 pr-3">
//       <div className="d-avatar d-avatar-placeholder">
//         <div className="bg-accent text-accent-content h-10 w-10 rounded-full">
//           <span>PL</span>
//         </div>
//       </div>
//       <div>
//         <h3 className="font-semibold">Placeholder</h3>
//         <p className="line-clamp-1 text-sm break-all opacity-75">
//           This is a placeholder message content.
//         </p>
//       </div>
//     </article>
//   );
// }
