export type Scope = 'development' | 'production';

export interface AppConfiguration {
	port: number;
	environment: Scope;
	database: DatabaseConfiguration;
	redis: RedisConfiguration;
	queueCsvProcessor: string;
	bullmq: BullmqConfiguration;
}

interface RedisConfiguration {
	host: string;
	port: number;
}

interface DatabaseConfiguration {
	host: string;
	port: number;
	user: string;
	password: string;
	database: string;
}

interface BullmqConfiguration {
	attempts: number;
	delay: number;
	removeOnComplete: number;
	removeOnFail: boolean;
	backoffType: string;
}