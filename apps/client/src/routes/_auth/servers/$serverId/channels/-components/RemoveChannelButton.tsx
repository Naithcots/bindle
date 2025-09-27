import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { TrashIcon, TriangleAlertIcon } from "lucide-react";
import { useRef } from "react";
import { trpcQuery } from "../../../../../../../lib/trpc";

const DIALOG_ID = "remove-channel-modal";

interface RemoveChannelButtonProps {
  serverId: string;
  channelId: string;
  channelName: string;
}

export default function RemoveChannelButton({
  serverId,
  channelId,
  channelName,
}: RemoveChannelButtonProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const queryClient = useQueryClient();
  const { error, isPending, mutate } = useMutation(
    trpcQuery.channels.remove.mutationOptions({
      onSuccess: async () => {
        closeDialog();
        router.invalidate();
        queryClient.invalidateQueries({
          queryKey: trpcQuery.servers.channelList.queryKey({ serverId }),
        });
        router.navigate({
          to: "/servers/$serverId",
          params: { serverId },
        });
      },
    }),
  );

  const showDialog = () => {
    dialogRef.current?.showModal();
  };

  function closeDialog() {
    dialogRef.current?.close();
  }

  return (
    <span>
      <button
        onClick={showDialog}
        className="d-btn d-btn-error d-btn-square d-btn-sm"
      >
        <TrashIcon size={18} />
      </button>
      <dialog
        ref={dialogRef}
        id={DIALOG_ID}
        onCancel={(ev) => {
          if (isPending) ev.preventDefault();
        }}
        className="d-modal"
      >
        <div className="d-modal-box">
          <h3 className="text-lg font-bold">Remove Channel</h3>
          <p className="py-4">
            Are you sure you want to remove the channel{" "}
            <span className="font-semibold">#{channelName}</span>? This action
            cannot be undone.
          </p>
          {error && (
            <div className="d-alert d-alert-error">
              <TriangleAlertIcon />
              <p>{error?.message}</p>
            </div>
          )}
          <div className="d-modal-action">
            <button
              disabled={isPending}
              onClick={() => mutate({ channelId, serverId })}
              className="d-btn d-btn-error"
            >
              {isPending ? (
                <span className="d-loading d-loading-spinner d-loading-sm" />
              ) : (
                "Confirm"
              )}
            </button>
            <form method="dialog">
              <button disabled={isPending} className="d-btn d-btn-accent">
                Cancel
              </button>
            </form>
          </div>
        </div>
      </dialog>
    </span>
  );
}
