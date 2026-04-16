import IORedis, { type Redis } from "ioredis";

import { appConfig } from "./config";

const redisOptions = {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
} as const;

let sharedRedisConnection: Redis | null = null;

export const createRedisConnection = () =>
  new IORedis(appConfig.redisUrl, redisOptions);

export const getSharedRedisConnection = () => {
  if (!sharedRedisConnection) {
    sharedRedisConnection = createRedisConnection();
  }

  return sharedRedisConnection;
};
