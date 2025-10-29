import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { TrashIcon, TriangleAlertIcon } from "lucide-react";
import { useState } from "react";
import { trpcQuery } from "../../../../../../../lib/trpc";
import Modal from "../../../../../../components/modal";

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
  const [removeChannelDialogOpen, setRemoveChannelDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  const { error, isPending, mutate } = useMutation(
    trpcQuery.channels.remove.mutationOptions({
      onSuccess: async () => {
        setRemoveChannelDialogOpen(false);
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

  return (
    <span>
      <button
        type="button"
        onClick={() => setRemoveChannelDialogOpen(true)}
        className="d-btn d-btn-error d-btn-square d-btn-sm"
      >
        <TrashIcon size={18} />
      </button>
      <Modal
        id={DIALOG_ID}
        open={removeChannelDialogOpen}
        onClose={() => setRemoveChannelDialogOpen(false)}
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
              type="button"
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
              <button
                type="button"
                disabled={isPending}
                className="d-btn d-btn-accent"
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      </Modal>
    </span>
  );
}
