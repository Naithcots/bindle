import {
  hasZodFastifySchemaValidationErrors,
  isResponseSerializationError,
} from "fastify-type-provider-zod";
import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import type { ErrorReply } from "./shared/schemas.ts";

const errorHandler = (
  err: FastifyError,
  _: FastifyRequest,
  reply: FastifyReply,
) => {
  if (hasZodFastifySchemaValidationErrors(err)) {
    return reply.status(400).send({
      error: "Bad Request",
      message: "Invalid request data",
      statusCode: 400,
    } satisfies ErrorReply);
  }

  if (isResponseSerializationError(err)) {
    return reply.status(500).send({
      error: "Internal Server Error",
      message: "Response serialization error",
      statusCode: 500,
    } satisfies ErrorReply);
  }

  return reply.status(500).send({
    error: "Internal Server Error",
    message: err.message || "An unexpected error occurred",
    statusCode: 500,
  } satisfies ErrorReply);
};

export default errorHandler;
