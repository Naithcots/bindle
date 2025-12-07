// import { type Prisma, prisma } from "@repo/db";
// import z from "zod";
// import { broadcast } from "../lib/roomManager.ts";
// import { uploadFile } from "../lib/storage.ts";
// import authPlugin from "../plugins/auth.ts";
// import { createMessageInput } from "../trpc/routers/messages/input/create-input.ts";
// import { messageOutput } from "../trpc/shared/output/message-output.ts";
// import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";

// export const messagesRouter: FastifyPluginAsyncZod = async (fastify) => {
//   fastify.register(authPlugin);

//   fastify.post(
//     "/",
//     {
//       schema: {
//         consumes: ["multipart/form-data"],
//         body: createMessageInput,
//         // z.object({
//         //   metaId: z.string(),
//         //   metaType: z.enum(["channel", "conversation"]),
//         //   tempId: z.string(),
//         //   contents: z.string(),
//         //   files: z.custom<MultipartFile>().array().max(5).optional(),
//         // }),
//         response: {
//           201: messageOutput,
//           400: z.object({ error: z.string() }),
//           404: z.object({ error: z.string() }),
//           500: z.object({ error: z.string() }),
//         },
//       },
//     },
//     async (req, reply) => {
//       const { metaId, metaType, tempId, contents, attachments = [] } = req.body;
//       const { user } = req;

//       return prisma.$transaction(async (tx) => {
//         switch (metaType) {
//           case "channel": {
//             const channel = await tx.channel.findUnique({
//               where: {
//                 id: metaId,
//                 server: { members: { some: { id: user.id } } },
//               },
//             });
//             if (!channel) return reply.status(404).send({ error: "Not found" });
//             break;
//           }
//           case "conversation": {
//             const conversation = await tx.conversation.findUnique({
//               where: {
//                 id: metaId,
//                 participants: { some: { id: user.id } },
//               },
//             });
//             if (!conversation)
//               return reply.status(404).send({ error: "Not found" });
//             break;
//           }
//           default:
//             return reply.status(400).send({ error: "Bad request" });
//         }

//         const {
//           author: { profile },
//           ...message
//         } = await tx.message.create({
//           data: {
//             content: contents,
//             authorId: user.id,
//             ...(metaType === "channel"
//               ? { channelId: metaId }
//               : { conversationId: metaId }),
//           },
//           include: {
//             author: {
//               include: {
//                 profile: {
//                   select: {
//                     nickname: true,
//                     avatar: { select: { url: true } },
//                   },
//                 },
//               },
//             },
//           },
//         });

//         const uploadMutations = attachments.map(async (file) => {
//           const buffer = await file.toBuffer();
//           const response = await uploadFile(
//             buffer,
//             file.mimetype,
//             file.filename,
//           );
//           return { response, file, buffer };
//         });
//         let fileResults: Prisma.FileGetPayload<Prisma.FileDefaultArgs>[] = [];
//         try {
//           const uploadMutationResults = await Promise.all(uploadMutations);
//           const fileQueries = uploadMutationResults.map(
//             ({ response, file, buffer }) =>
//               tx.file.create({
//                 data: {
//                   url: response.url,
//                   mimeType: file.mimetype,
//                   size: buffer.byteLength,
//                   uploaderId: user.id,
//                   messageAttachments: {
//                     connect: {
//                       id: message.id,
//                     },
//                   },
//                 },
//               }),
//           );
//           fileResults = await Promise.all(fileQueries);
//         } catch (e) {
//           console.error(e);
//           return reply.status(500).send({ error: "Upload failed" });
//         }

//         const files = fileResults.map((file) => ({
//           id: file.id,
//           url: file.url,
//           mimeType: file.mimeType,
//           size: file.size,
//         }));

//         broadcast({
//           message: {
//             type: "room:new-message",
//             payload: {
//               data: {
//                 ...message,
//                 createdAt: message.createdAt.toISOString(),
//                 updatedAt: message.updatedAt.toISOString(),
//                 attachments: files,
//                 sender: {
//                   nickname: profile.nickname,
//                   avatarUrl: profile?.avatar?.url || null,
//                 },
//               },
//               tempId,
//             },
//           },
//           room: { id: metaId, type: metaType },
//         });

//         return reply.send({
//           ...message,
//           sender: {
//             nickname: profile.nickname,
//             avatarUrl: profile?.avatar?.url || null,
//           },
//           createdAt: message.createdAt.toISOString(),
//           updatedAt: message.updatedAt.toISOString(),
//           attachments: files,
//         });
//       });
//     },
//   );

//   // fastify.post<{
//   //   Reply: {
//   //     201: { url: string };
//   //     400: { error: string };
//   //     500: { error: string };
//   //   };
//   // }>("/", async (req, reply) => {
//   //   let file: MultipartFile | undefined;
//   //   try {
//   //     file = await req.file({ limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB limit
//   //   } catch {
//   //     return reply.status(400).send({ error: "File size exceeds limit" });
//   //   }

//   //   if (!file) {
//   //     return reply.status(400).send({ error: "No file uploaded" });
//   //   }

//   //   const data = await file.toBuffer();

//   //   let url: string;
//   //   try {
//   //     const response = await uploadFile(data, file.mimetype, file.filename);
//   //     url = response.url;
//   //   } catch (err) {
//   //     req.log.error(`Upload to storage failed: ${err}`);
//   //     return reply.status(500).send({ error: "File upload failed" });
//   //   }

//   //   await prisma.file.create({
//   //     data: {
//   //       url,
//   //       mimeType: file.mimetype,
//   //       size: data.byteLength,
//   //       uploaderId: req.user.id,
//   //     },
//   //   });

//   //   return reply.status(201).send({ url });
//   // });
// };
