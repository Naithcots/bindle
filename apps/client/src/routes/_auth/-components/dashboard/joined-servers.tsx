import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import Avatar from "@/components/avatar";
import { trpc } from "@/lib/singletons";

export default function JoinedServers() {
  const { data } = useSuspenseQuery(
    trpc.servers.list.queryOptions({ joined: true }),
  );
  const navigate = useNavigate();

  return (
    <section className="my-4">
      {data.length === 0 ? (
        <p>You have not joined any servers yet.</p>
      ) : (
        <ul className="flex gap-x-2 overflow-x-auto">
          {data.map((server) => (
            <li key={Date.now()}>
              <button
                type="button"
                onClick={() =>
                  navigate({
                    to: "/servers/$serverId",
                    params: { serverId: server.id },
                  })
                }
                className="flex cursor-pointer flex-col items-center gap-y-1.5 rounded-lg border border-primary/50 px-4 py-2 hover:bg-primary/10"
              >
                <Avatar src={null} text={server.name} />
                <h4 className="line-clamp-1 font-semibold text-xs">
                  {server.name}
                </h4>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
