import fetchAuth from "../fetchAuth";

interface RequestBody {
  file: File;
}

interface ResponseData {
  url: string;
}

const uploadFile = async (data: RequestBody): Promise<ResponseData> => {
  const form = new FormData();
  form.append("file", data.file);

  const res = await fetchAuth("/uploads", {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    throw new Error("File upload failed");
  }

  return await res.json();
};

export default uploadFile;
