import { authRouter } from "./routers/auth/auth";
import { serversRouter } from "./routers/servers";
import { router } from "./trpc";

export const appRouter = router({
  auth: authRouter,
  servers: serversRouter,
});

export type AppRouter = typeof appRouter;
