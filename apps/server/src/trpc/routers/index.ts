import { router } from "../index.ts";
import { authRouter } from "./auth/index.ts";
import { channelsRouter } from "./channels/index.ts";
import { conversationsRouter } from "./conversations/index.ts";
import { messagesRouter } from "./messages/index.ts";
import { serversRouter } from "./servers/index.ts";
import { usersRouter } from "./users/index.ts";

export const appRouter = router({
  auth: authRouter,
  servers: serversRouter,
  channels: channelsRouter,
  conversations: conversationsRouter,
  messages: messagesRouter,
  users: usersRouter,
});

export type AppRouter = typeof appRouter;
