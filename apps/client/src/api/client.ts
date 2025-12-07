import createFetchClient, { type Middleware } from "openapi-fetch";
import createTanstackQueryClient from "openapi-react-query";
import { getAuthToken } from "@/providers/auth/auth-context";
import type { paths } from "@repo/types/openapi";

const baseUrl = import.meta.env.VITE_API_URL;

const fetchClient = createFetchClient<paths>({
  baseUrl,
});

const authMiddleware: Middleware = {
  onRequest: ({ request }) => {
    const authToken = getAuthToken();

    if (authToken) {
      request.headers.set("Authorization", `Bearer ${authToken}`);
    }

    return request;
  },
};

fetchClient.use(authMiddleware);

export { fetchClient };
export const $api = createTanstackQueryClient(fetchClient);
