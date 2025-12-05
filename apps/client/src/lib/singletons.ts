import { QueryClient } from "@tanstack/react-query";
import {
  createTRPCClient,
  httpBatchLink,
  httpLink,
  isNonJsonSerializable,
  splitLink,
} from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import createFetchClient from "openapi-fetch";
import createClient from "openapi-react-query";
import type { paths } from "@repo/types/openapi";
import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "../../../server/src/trpc/routers";

export const queryClient = new QueryClient();

const fetchClient = createFetchClient<paths>({
  baseUrl: import.meta.env.VITE_API_URL,
  fetch: async (input) => {
    const token = localStorage.getItem("token");
    const headers = new Headers(input.headers);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return fetch(input, {
      ...input,
      headers,
    });
  },
});

export const trpcClient = createTRPCClient<AppRouter>({
  links: [
    splitLink({
      condition: (op) => isNonJsonSerializable(op.input),
      true: httpLink({
        url: import.meta.env.VITE_API_TRPC_URL,
        headers: () => {
          const token = localStorage.getItem("token");
          return {
            Authorization: token ? `Bearer ${token}` : "",
          };
        },
      }),
      false: httpBatchLink({
        url: import.meta.env.VITE_API_TRPC_URL,
        headers: () => {
          const token = localStorage.getItem("token");
          return {
            Authorization: token ? `Bearer ${token}` : "",
          };
        },
      }),
    }),
  ],
});

export const api = createClient(fetchClient);
export const trpc = createTRPCOptionsProxy({
  client: trpcClient,
  queryClient,
});

export type Inputs = inferRouterInputs<AppRouter>;
export type Outputs = inferRouterOutputs<AppRouter>;
