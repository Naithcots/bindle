import fp from "fastify-plugin";
import { type Config, getConfig } from "../lib/configuration.ts";
import type { FastifyPluginAsync } from "fastify";

declare module "fastify" {
  interface FastifyInstance {
    config: Config;
  }
}

const configurationPlugin: FastifyPluginAsync = async (fastify) => {
  const config = await getConfig();
  fastify.decorate("config", config);
};

export default fp(configurationPlugin, { name: "configuration" });
