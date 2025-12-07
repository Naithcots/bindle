import { randomUUID } from "node:crypto";
import { PutObjectCommand, type S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { Socket } from "socket.io";

export const getSocketAuthToken = (socket: Socket): string | null =>
  socket.handshake.auth?.token ?? null;

export const getS3PutSignedUrl = async (
  bucket: string,
  fileName: string,
  contentType: string,
  publicBaseUrl: string,
  client: S3Client,
  expiresIn: number = 3600,
) => {
  if (expiresIn < 0 || expiresIn > 7 * 24 * 60 * 60) {
    throw new Error("expiresIn cannot be greater than 7 days (604800 seconds)");
  }

  const key = `${randomUUID()}-${fileName}`;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  });

  const url = await getSignedUrl(client, command, { expiresIn });

  const publicUrl = `${publicBaseUrl}/${key}`;

  return {
    url,
    publicUrl,
    key,
  };
};
