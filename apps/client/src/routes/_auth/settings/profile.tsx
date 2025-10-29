import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { FormEventHandler } from "react";
import { trpcQuery } from "../../../../lib/trpc";
import uploadProfileAvatar from "../../../api/queries/uploadProfileAvatar";
import Avatar from "../../../components/avatar";

export const Route = createFileRoute("/_auth/settings/profile")({
  loader: ({ context: { queryClient, trpc } }) => {
    queryClient.ensureQueryData(trpc.auth.current.queryOptions());
  },
  component: RouteComponent,
});

function RouteComponent() {
  const currentUserQuery = useSuspenseQuery(
    trpcQuery.auth.current.queryOptions(),
  );
  const uploadAvatarMutation = useMutation({
    mutationKey: ["upload-avatar"],
    mutationFn: uploadProfileAvatar,
    onSuccess: () => {
      currentUserQuery.refetch();
    },
  });

  const handleSubmit: FormEventHandler<HTMLFormElement> = (ev) => {
    ev.preventDefault();
    const formData = new FormData(ev.currentTarget);
    uploadAvatarMutation.mutate(formData);
  };

  return (
    <div className="p-4">
      <article className="space-y-2">
        <h3 className="text-xl font-semibold">Avatar Upload</h3>
        <Avatar
          src={currentUserQuery.data?.avatarUrl ?? null}
          name={currentUserQuery.data?.nickname ?? "User"}
          size="xl"
        />
        <form
          encType="multipart/form-data"
          method="post"
          onSubmit={handleSubmit}
        >
          <input
            type="file"
            disabled
            name="avatar"
            className="d-file-input block"
          />
          <button type="submit" disabled className="d-btn d-btn-primary mt-2">
            Upload Avatar
          </button>
        </form>
      </article>
    </div>
  );
}
