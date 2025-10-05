import { authRouter } from "./routers/auth/auth.ts";
import { channelsRouter } from "./routers/channels.ts";
import { conversationsRouter } from "./routers/conversations.ts";
import { messagesRouter } from "./routers/messages.ts";
import { serversRouter } from "./routers/servers.ts";
import { usersRouter } from "./routers/users.ts";
import { router } from "./trpc.ts";

export const appRouter = router({
  auth: authRouter,
  servers: serversRouter,
  channels: channelsRouter,
  conversations: conversationsRouter,
  messages: messagesRouter,
  users: usersRouter,
});

export type AppRouter = typeof appRouter;
