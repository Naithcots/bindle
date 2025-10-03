import fetchAuth from "../fetchAuth";

type RequestBody = FormData;

interface ResponseData {
  url: string;
}

const uploadProfileAvatar = async (
  formData: RequestBody,
): Promise<ResponseData> => {
  const res = await fetchAuth("/auth/avatar", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error("Avatar upload failed");
  }

  return await res.json();
};

export default uploadProfileAvatar;
