import { authRouter } from "./routers/auth/auth";
import { channelsRouter } from "./routers/channels";
import { conversationsRouter } from "./routers/conversations";
import { messagesRouter } from "./routers/messages";
import { serversRouter } from "./routers/servers";
import { usersRouter } from "./routers/users";
import { router } from "./trpc";

export const appRouter = router({
  auth: authRouter,
  servers: serversRouter,
  channels: channelsRouter,
  conversations: conversationsRouter,
  messages: messagesRouter,
  users: usersRouter,
});

export type AppRouter = typeof appRouter;
