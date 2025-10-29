import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangleIcon, DoorOpenIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { trpcQuery } from "../../../../../../lib/trpc";
import Modal from "../../../../../components/modal";
import { useAuth } from "../../../../../providers/auth/auth-context";

export const Route = createFileRoute("/_auth/servers/$serverId/settings/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { serverId } = Route.useParams();
  const { user } = useAuth();
  const { data } = useSuspenseQuery(
    trpcQuery.servers.get.queryOptions(serverId),
  );
  const navigate = Route.useNavigate();

  const leaveServerMutation = useMutation(
    trpcQuery.servers.leave.mutationOptions({
      onSuccess: () => {
        navigate({ to: "/" });
      },
    }),
  );

  const isOwner = user?.id === data.ownerId;

  return (
    <main className="p-4">
      <h2 className="mb-3 text-2xl font-bold">{data.name}</h2>
      {isOwner && <OwnerZone />}
      <section className="mb-3">
        <h3 className="mb-1 text-lg font-semibold">General</h3>
        <ul>
          <li>
            <button
              type="button"
              onClick={() => leaveServerMutation.mutate(serverId)}
              className="d-btn d-btn-error"
            >
              <DoorOpenIcon /> Leave Server
            </button>
          </li>
        </ul>
      </section>
    </main>
  );
}

function OwnerZone() {
  const MODAL_KEY = "delete-server-modal";

  const { serverId } = Route.useParams();
  const navigate = Route.useNavigate();

  const [deleteServerDialogOpen, setDeleteServerDialogOpen] = useState(false);

  const { data } = useSuspenseQuery(
    trpcQuery.servers.get.queryOptions(serverId),
  );
  const deleteServerMutation = useMutation(
    trpcQuery.servers.delete.mutationOptions({
      onSuccess: () => {
        navigate({ to: "/" });
      },
    }),
  );

  return (
    <section className="mb-3">
      <h3 className="mb-1 text-lg font-semibold">Owner Zone</h3>
      <ul>
        <li>
          <button
            type="button"
            onClick={() => setDeleteServerDialogOpen(true)}
            className="d-btn d-btn-error"
          >
            <XIcon /> Delete Server
          </button>
        </li>
      </ul>
      <Modal
        id={MODAL_KEY}
        open={deleteServerDialogOpen}
        onClose={() => setDeleteServerDialogOpen(false)}
      >
        <div className="d-modal-box">
          <h3 className="text-lg font-bold">Delete {data.name}?</h3>
          <p className="py-4">
            This action cannot be undone. This will permanently delete the
            server and remove all of its members.
          </p>
          {deleteServerMutation.isError && (
            <div className="d-alert d-alert-error">
              <AlertTriangleIcon />
              An error occurred while trying to delete the server. Please try
              again.
            </div>
          )}
          <div className="d-modal-action">
            <button
              type="button"
              disabled={deleteServerMutation.isPending}
              onClick={() => deleteServerMutation.mutate(serverId)}
              className="d-btn d-btn-error"
            >
              Confirm
            </button>
            <form method="dialog">
              <button
                type="button"
                disabled={deleteServerMutation.isPending}
                className="d-btn d-btn-primary"
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      </Modal>
    </section>
  );
}
