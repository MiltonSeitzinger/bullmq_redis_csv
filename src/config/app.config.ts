import { AppConfiguration, Scope } from './config.interface';

export const configuration = (): AppConfiguration => {
  const { env } = process;
  return {
    port: parseInt(env.PORT, 10),
    environment: env.SCOPE as Scope,
    queueCsvProcessor: env.QUEUE_CSV_PROCESSOR,
    database: {
      host: env.DATABASE_HOST,
      port: parseInt(env.DATABASE_PORT, 10),
      user: env.DATABASE_USER,
      password: env.DATABASE_PASSWORD,
      database: env.DATABASE_DATABASE,
    },
    redis: {
      host: env.REDIS_HOST,
      port: parseInt(env.REDIS_PORT, 10),
    },
  };
};
