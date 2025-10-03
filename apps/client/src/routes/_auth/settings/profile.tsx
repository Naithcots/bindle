import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { type FormEventHandler } from "react";
import { trpcQuery } from "../../../../lib/trpc";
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
    mutationFn: async (formData: FormData) => {
      const response = await fetch("http://localhost:8080/auth/avatar", {
        method: "POST",
        body: formData,
        headers: {
          authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) {
        throw new Error("Failed to upload avatar");
      }
      return response.json();
    },
    onSuccess: () => {
      currentUserQuery.refetch();
    },
  });

  const avatarUrl = currentUserQuery.data?.profile?.avatarUrl;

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
          src={avatarUrl ?? null}
          name={currentUserQuery.data?.profile.nickname ?? "Unknown"}
          size="xl"
        />
        <form
          encType="multipart/form-data"
          method="post"
          onSubmit={handleSubmit}
        >
          <input type="file" name="avatar" className="d-file-input block" />
          <button type="submit" className="d-btn d-btn-primary mt-2">
            Upload Avatar
          </button>
        </form>
      </article>
    </div>
  );
}
