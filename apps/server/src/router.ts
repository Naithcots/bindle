import { authRouter } from "./routers/auth/auth";
import { channelsRouter } from "./routers/channels";
import { serversRouter } from "./routers/servers";
import { router } from "./trpc";

export const appRouter = router({
  auth: authRouter,
  servers: serversRouter,
  channels: channelsRouter,
});

export type AppRouter = typeof appRouter;
