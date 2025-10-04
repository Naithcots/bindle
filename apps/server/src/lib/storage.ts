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

  const response = await fetch(`${process.env.STORAGE_URL!}/upload`, {
    method: "POST",
    body: form,
    headers: {
      "x-api-key": process.env.STORAGE_API_KEY!,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to upload file to the storage: ${response.status}`);
  }

  return await response.json();
};
