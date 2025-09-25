import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { EditIcon, TriangleAlertIcon } from "lucide-react";
import { useRef, useState } from "react";
import { trpcQuery } from "../../../../../../../lib/trpc";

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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [channelNameInput, setChannelNameInput] = useState("");
  const router = useRouter();
  const queryClient = useQueryClient();
  const { error, isPending, mutate } = useMutation(
    trpcQuery.channels.update.mutationOptions({
      onSuccess: () => {
        closeDialog();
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

  function showDialog() {
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  return (
    <span>
      <button
        onClick={showDialog}
        className="d-btn d-btn-accent d-btn-square d-btn-sm"
      >
        <EditIcon size={18} />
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
                type="button"
                disabled={isPending}
                onClick={closeDialog}
                className="d-btn"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </span>
  );
}
