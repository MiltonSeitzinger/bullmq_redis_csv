import { ConfigService } from '@nestjs/config';
import { DataSourceOptions } from 'typeorm';

type SupportedDbType = 'postgres';

export const getTypeOrmConfig = async (
  configService?: ConfigService,
): Promise<DataSourceOptions> => {
  const get = (key: string): string =>
    configService
      ? configService.getOrThrow<string>(key)
      : (process.env[key] as string);

  const dbType = get('DATABASE_TYPE') as SupportedDbType;

  return {
    type: dbType,
    host: get('DATABASE_HOST'),
    port: Number(get('DATABASE_PORT')),
    username: get('DATABASE_USERNAME'),
    password: get('DATABASE_PASSWORD'),
    database: get('DATABASE_DATABASE'),
    entities: [],
    migrations: ['./dist/migrations/*.js'],
    synchronize: false,
    logging: false,
  };
};
