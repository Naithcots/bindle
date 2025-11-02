import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { broadcast } from "../../../lib/roomManager.ts";
import { protectedProcedure, router } from "../../index.ts";
import { messageOutput } from "../../shared/output/message-output.ts";

export const messagesRouter = router({
  // create: protectedProcedure
  //   .input(createMessageInput)
  //   .output(messageOutput)
  //   .mutation(async ({ input, ctx: { prisma, user } }) => {
  //     return prisma.$transaction(async (tx) => {
  //       switch (input.metaType) {
  //         case "channel": {
  //           const channel = await tx.channel.findUnique({
  //             where: {
  //               id: input.metaId,
  //               server: { members: { some: { id: user.id } } },
  //             },
  //           });
  //           if (!channel) throw new TRPCError({ code: "NOT_FOUND" });
  //           break;
  //         }
  //         case "conversation": {
  //           const conversation = await tx.conversation.findUnique({
  //             where: {
  //               id: input.metaId,
  //               participants: { some: { id: user.id } },
  //             },
  //           });
  //           if (!conversation) throw new TRPCError({ code: "NOT_FOUND" });
  //           break;
  //         }
  //         default:
  //           throw new TRPCError({ code: "BAD_REQUEST" });
  //       }

  //       const {
  //         author: { profile },
  //         ...message
  //       } = await tx.message.create({
  //         data: {
  //           content: contents,
  //           authorId: user.id,
  //           ...(input.metaType === "channel"
  //             ? { channelId: input.metaId }
  //             : { conversationId: input.metaId }),
  //         },
  //         include: {
  //           author: {
  //             include: {
  //               profile: {
  //                 select: {
  //                   nickname: true,
  //                   avatar: { select: { url: true } },
  //                 },
  //               },
  //             },
  //           },
  //         },
  //       });

  //       const uploadMutations = files.map(async (file) => {
  //         const data = await file.arrayBuffer();
  //         const buffer = Buffer.from(data);
  //         const response = await uploadFile(buffer, file.type, file.name);
  //         return { response, file };
  //       });
  //       let fileResults: File[] = [];
  //       try {
  //         const uploadMutationResults = await Promise.all(uploadMutations);
  //         const fileQueries = uploadMutationResults.map(({ response, file }) =>
  //           tx.file.create({
  //             data: {
  //               url: response.url,
  //               mimeType: file.type,
  //               size: file.size,
  //               uploaderId: user.id,
  //               messageAttachments: {
  //                 connect: {
  //                   id: message.id,
  //                 },
  //               },
  //             },
  //           }),
  //         );
  //         fileResults = await Promise.all(fileQueries);
  //       } catch (e) {
  //         console.error(e);
  //         throw new TRPCError({
  //           code: "INTERNAL_SERVER_ERROR",
  //           message: "Failed to create message attachments.",
  //         });
  //       }

  //       const attachments = fileResults.map((file) => ({
  //         id: file.id,
  //         url: file.url,
  //         mimeType: file.mimeType,
  //         size: file.size,
  //       }));

  //       broadcast({
  //         message: {
  //           type: "room:new-message",
  //           payload: {
  //             data: {
  //               ...message,
  //               createdAt: message.createdAt.toISOString(),
  //               updatedAt: message.updatedAt.toISOString(),
  //               attachments,
  //               sender: {
  //                 nickname: profile.nickname,
  //                 avatarUrl: profile?.avatar?.url || null,
  //               },
  //             },
  //             tempId: input.tempId,
  //           },
  //         },
  //         room: { id: input.metaId, type: input.metaType },
  //       });

  //       return {
  //         ...message,
  //         sender: {
  //           nickname: profile.nickname,
  //           avatarUrl: profile?.avatar?.url || null,
  //         },
  //         createdAt: message.createdAt.toISOString(),
  //         updatedAt: message.updatedAt.toISOString(),
  //         attachments,
  //       };
  //     });
  //   }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        content: z.string().min(1),
      }),
    )
    .output(messageOutput)
    .mutation(async ({ input: { id, content }, ctx: { prisma, user } }) => {
      const {
        author: { profile },
        ...message
      } = await prisma.message.update({
        where: {
          id,
          authorId: user.id,
        },
        data: {
          content,
        },
        include: {
          attachments: true,
          author: {
            include: {
              profile: {
                select: { nickname: true, avatar: { select: { url: true } } },
              },
            },
          },
        },
      });

      if (!message.channelId && !message.conversationId) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Message is not associated with a channel or conversation.",
        });
      }

      const roomId = message.channelId ?? message.conversationId;
      if (!roomId) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Message is not associated with a channel or conversation.",
        });
      }

      broadcast({
        room: {
          id: roomId,
          type: message.channelId ? "channel" : "conversation",
        },
        message: {
          type: "room:update-message",
          payload: {
            tempId: "",
            data: {
              ...message,
              sender: {
                nickname: profile.nickname,
                avatarUrl: profile?.avatar?.url || null,
              },
              createdAt: message.createdAt.toISOString(),
              updatedAt: message.updatedAt.toISOString(),
            },
          },
        },
      });
      return {
        ...message,
        sender: {
          nickname: profile.nickname,
          avatarUrl: profile?.avatar?.url || null,
        },
        createdAt: message.createdAt.toISOString(),
        updatedAt: message.updatedAt.toISOString(),
      };
    }),
  delete: protectedProcedure
    .input(z.string())
    .output(z.object({ success: z.boolean() }))
    .mutation(async ({ input, ctx: { prisma, user } }) => {
      const {
        author: { profile },
        createdAt,
        updatedAt,
        ...message
      } = await prisma.message.delete({
        where: {
          id: input,
          authorId: user.id,
        },
        include: {
          author: {
            include: {
              profile: {
                select: { nickname: true, avatar: { select: { url: true } } },
              },
            },
          },
        },
      });

      const avatarUrl = profile?.avatar?.url || null;
      const roomId = message.channelId ?? message.conversationId;
      if (!roomId) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Message is not associated with a channel or conversation.",
        });
      }

      broadcast({
        room: {
          id: roomId,
          type: message.channelId ? "channel" : "conversation",
        },
        message: {
          type: "room:delete-message",
          payload: {
            tempId: "",
            data: {
              ...message,
              attachments: [],
              sender: { nickname: profile.nickname, avatarUrl },
              createdAt: createdAt.toISOString(),
              updatedAt: updatedAt.toISOString(),
            },
          },
        },
      });
      return { success: true };
    }),
});
