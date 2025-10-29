import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { EditIcon, TriangleAlertIcon } from "lucide-react";
import { useState } from "react";
import { trpcQuery } from "../../../../../../../lib/trpc";
import Modal from "../../../../../../components/modal";

const DIALOG_ID = "update-channel-modal";

interface UpdateChannelButtonProps {
  serverId: string;
  channelId: string;
  channelName: string;
}

export default function UpdateChannelButton({
  serverId,
  channelId,
  channelName,
}: UpdateChannelButtonProps) {
  const [channelNameInput, setChannelNameInput] = useState("");
  const [updateChannelDialogOpen, setUpdateChannelDialogOpen] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { error, isPending, mutate } = useMutation(
    trpcQuery.channels.update.mutationOptions({
      onSuccess: () => {
        setUpdateChannelDialogOpen(false);
        router.invalidate();
        queryClient.invalidateQueries({
          queryKey: trpcQuery.channels.get.queryKey(channelId),
        });
        queryClient.invalidateQueries({
          queryKey: trpcQuery.servers.channelList.queryKey({ serverId }),
        });
      },
    }),
  );

  return (
    <span>
      <button
        type="button"
        onClick={() => setUpdateChannelDialogOpen(true)}
        className="d-btn d-btn-accent d-btn-square d-btn-sm"
      >
        <EditIcon size={18} />
      </button>
      <Modal
        id={DIALOG_ID}
        open={updateChannelDialogOpen}
        onClose={() => setUpdateChannelDialogOpen(false)}
      >
        <div className="d-modal-box">
          <h3 className="text-lg font-bold">Update Channel</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              mutate({ channelId, serverId, name: channelNameInput });
            }}
          >
            <fieldset className="d-fieldset">
              <legend className="d-fieldset-legend">Name</legend>
              <input
                type="text"
                required
                minLength={2}
                maxLength={32}
                value={channelNameInput}
                onChange={(e) => setChannelNameInput(e.target.value)}
                disabled={isPending}
                placeholder={channelName}
                className="d-input"
              />
            </fieldset>
            {error && (
              <div className="d-alert d-alert-error">
                <TriangleAlertIcon />
                <p>{error?.message}</p>
              </div>
            )}
            <div className="d-modal-action">
              <button
                type="submit"
                disabled={isPending}
                className="d-btn d-btn-primary"
              >
                {isPending ? (
                  <span className="d-loading d-loading-spinner d-loading-sm" />
                ) : (
                  "Save"
                )}
              </button>
              <button
                type="submit"
                disabled={isPending}
                onClick={() => setUpdateChannelDialogOpen(false)}
                className="d-btn"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </span>
  );
}
