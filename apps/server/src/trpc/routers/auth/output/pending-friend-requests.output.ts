import z from "zod";
import { userOutput } from "../../../shared/output/user.output.ts";

export const pendingFriendRequestsOutput = z.object({
  received: z.array(userOutput),
  sent: z.array(userOutput),
});
