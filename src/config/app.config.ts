import type { AppConfiguration, Scope } from './config.interface';

export const configuration = (): AppConfiguration => {
	const { env } = process;
	return {
		port: parseInt(env['PORT']!, 10),
		environment: env['SCOPE'] as Scope,
		queueCsvProcessor: env['QUEUE_CSV_PROCESSOR']!,
		database: {
			host: env['DATABASE_HOST']!,
			port: parseInt(env['DATABASE_PORT']!, 10),
			user: env['DATABASE_USER']!,
			password: env['DATABASE_PASSWORD']!,
			database: env['DATABASE_DATABASE']!
		},
		redis: {
				host: env['REDIS_HOST']!,
			port: parseInt(env['REDIS_PORT']!, 10)
		},
		bullmq: {
			attempts: parseInt(env['BULLMQ_ATTEMPTS']!, 10),
			delay: parseInt(env['BULLMQ_DELAY']!, 10),
			removeOnComplete: parseInt(env['BULLMQ_REMOVE_ON_COMPLETE']!, 10),
			removeOnFail: env['BULLMQ_REMOVE_ON_FAIL'] === 'true',
			backoffType: env['BULLMQ_BACKOFF_TYPE']!
		}
	};
};
