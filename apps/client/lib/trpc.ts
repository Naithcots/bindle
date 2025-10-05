import { QueryClient } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import type { AppRouter } from "../../server/src/router";

export const queryClient = new QueryClient();

export const trpc = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({
      url: import.meta.env.VITE_API_TRPC_URL,
      headers: () => {
        const token = localStorage.getItem("token");
        return {
          Authorization: token ? `Bearer ${token}` : "",
        };
      },
    }),
  ],
});

export const trpcQuery = createTRPCOptionsProxy({
  client: trpc,
  queryClient,
});
