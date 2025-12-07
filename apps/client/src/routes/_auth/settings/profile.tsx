import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { $api, fetchClient } from "@/api/client";
import Avatar from "../../../components/avatar";

export const Route = createFileRoute("/_auth/settings/profile")({
  loader: ({ context: { queryClient } }) => {
    queryClient.ensureQueryData($api.queryOptions("get", "/auth/current"));
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { data, refetch } = useSuspenseQuery(
    $api.queryOptions("get", "/auth/current"),
  );

  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const handleSubmit = async (formData: FormData) => {
    const file = formData.get("file") as File;

    const { data } = await fetchClient.GET("/uploads/", {
      params: { query: { contentType: file.type } },
    });

    if (!data) {
      console.error("Failed to upload file.");
      return;
    }

    const response = await fetch(data.url, {
      method: "PUT",
      body: file,
      headers: {
        "Content-Type": file.type,
      },
    });

    if (!response.ok) {
      console.error("Failed to upload file. (2)");
      return;
    }

    const uploadData = await response.json();

    console.log(uploadData);
  };

  return (
    <div className="p-4">
      <article className="space-y-2">
        <h3 className="font-semibold text-xl">Avatar Upload</h3>
        <Avatar
          src={data.avatarUrl ?? imageUrl ?? null}
          text={data.nickname ?? "User"}
          size="xl"
        />
        <form action={handleSubmit}>
          <input type="file" name="file" className="d-file-input block" />
          <button type="submit" className="d-btn d-btn-primary mt-2">
            Upload Avatar
          </button>
        </form>
      </article>
    </div>
  );
}
