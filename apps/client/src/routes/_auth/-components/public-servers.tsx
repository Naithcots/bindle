import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { inferInput, inferOutput } from "@trpc/tanstack-react-query";
import { AlertTriangleIcon, InfoIcon } from "lucide-react";
import { useState } from "react";
import { trpcQuery } from "../../../../lib/trpc";
import Avatar from "../../../components/avatar";
import Modal from "../../../components/modal";

const MODAL_KEY = "server-join-modal";

type ServerListJoinedInput = inferInput<
  typeof trpcQuery.servers.list
>["joined"];
type Server = inferOutput<typeof trpcQuery.servers.list>[number];

interface PublicServersProps {
  joined?: ServerListJoinedInput;
}

export default function PublicServers({
  joined = undefined,
}: PublicServersProps) {
  const [selectedServer, setSelectedServer] = useState<Server | null>(null);
  const navigate = useNavigate();

  const { data: servers } = useSuspenseQuery(
    trpcQuery.servers.list.queryOptions({ joined }),
  );

  const joinServerMutation = useMutation(
    trpcQuery.servers.join.mutationOptions(),
  );

  const openJoinConfirmDialog = (server: Server) => {
    setSelectedServer(server);
  };

  const joinServer = () => {
    if (!selectedServer) return;
    joinServerMutation.mutate(selectedServer.id, {
      onSuccess: () => {
        navigate({
          to: "/servers/$serverId",
          params: { serverId: selectedServer.id },
        });
      },
    });
  };

  if (servers.length === 0) {
    return (
      <div className="d-alert d-alert-info">
        <InfoIcon size={20} /> No public servers available.
      </div>
    );
  }

  return (
    <>
      <ul className="my-2 grid grid-cols-[repeat(auto-fill,_minmax(100px,_1fr))] gap-2">
        {servers.map((server) => (
          <li
            key={server.id}
            className="bg-base-200 rounded-box border-base-100 grid place-items-center border p-2 text-center"
          >
            <Avatar name={server.name} src={null} />
            <p className="mt-1 text-sm font-semibold">{server.name}</p>
            <button
              type="button"
              onClick={() => openJoinConfirmDialog(server)}
              className="d-btn d-btn-sm d-btn-secondary mt-2 w-full"
            >
              Join
            </button>
          </li>
        ))}
      </ul>
      <Modal
        id={MODAL_KEY}
        open={!!selectedServer}
        onClose={() => {
          setSelectedServer(null);
        }}
      >
        <div className="d-modal-box">
          <h3 className="text-lg font-bold">Join {selectedServer?.name}?</h3>
          <p className="py-4">
            Are you sure you want to join the server "{selectedServer?.name}"?
          </p>
          {joinServerMutation.isError && (
            <div className="d-alert d-alert-error">
              <AlertTriangleIcon />
              An error occurred while joining the server. Please try again.
            </div>
          )}
          <div className="d-modal-action">
            <button
              type="button"
              disabled={joinServerMutation.isPending}
              onClick={joinServer}
              className="d-btn d-btn-accent"
            >
              Join
            </button>

            <form method="dialog">
              <button type="button" className="d-btn d-btn-error">
                Cancel
              </button>
            </form>
          </div>
        </div>
      </Modal>
    </>
  );
}
