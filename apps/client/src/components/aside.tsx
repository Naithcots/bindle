import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { HouseIcon, SearchIcon } from "lucide-react";
import { trpcQuery } from "../../lib/trpc";

export default function Aside() {
  const { serverId } = useParams({ strict: false });

  const mode = serverId ? "server" : "root";

  return (
    <aside className="flex grow md:min-w-56 md:grow-0">
      <div className="bg-base-300 text-base-content flex w-full flex-col p-3">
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
    </ul>
  );
}

function ServerHeader({ serverId }: { serverId: string }) {
  const { data } = useQuery(trpcQuery.servers.get.queryOptions(serverId));

  return (
    <div>
      <h2 className="text-xl font-semibold">{data?.name}</h2>
    </div>
  );
}

function RootContent() {
  return (
    <>
      <h2 className="mb-3 text-xs font-semibold uppercase opacity-75">
        direct messages
      </h2>
      <div className="space-y-2 overflow-y-auto">
        <p className="text-center text-xs">Inbox is empty!</p>
      </div>
    </>
  );
}

function ServerContent({ serverId }: { serverId: string }) {
  const { data } = useQuery(
    trpcQuery.servers.channelList.queryOptions({ serverId }),
  );

  return (
    <>
      <h2 className="mb-3 text-xs font-semibold uppercase opacity-75">
        channels
      </h2>
      <div className="space-y-2 overflow-y-auto">
        {data?.map(({ id, name }) => (
          <Link
            to="/servers/$serverId/channels/$channelId"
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
