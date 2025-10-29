import { getConfig } from "./configuration.ts";

const config = getConfig();

export const uploadFile = async (
  data: Buffer,
  mimetype: string,
  filename: string,
): Promise<{ url: string }> => {
  const form = new FormData();
  form.append(
    "file",
    new Blob([new Uint8Array(data)], { type: mimetype }),
    filename,
  );

  const response = await fetch(`${config.STORAGE_URL}/upload`, {
    method: "POST",
    body: form,
    headers: {
      "x-api-key": config.STORAGE_API_KEY,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to upload file to the storage: ${response.status}`);
  }

  return await response.json();
};
