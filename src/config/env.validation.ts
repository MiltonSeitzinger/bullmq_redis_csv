import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
	PORT: Joi.number().default(3000),
	SCOPE: Joi.string().valid('development', 'production').required(),
	REDIS_HOST: Joi.string().required(),
	REDIS_PORT: Joi.number().required(),
	DATABASE_HOST: Joi.string().required(),
	DATABASE_PORT: Joi.number().required(),
	DATABASE_USERNAME: Joi.string().required(),
	DATABASE_PASSWORD: Joi.string().required(),
	DATABASE_DATABASE: Joi.string().required(),
	QUEUE_CSV_PROCESOR: Joi.string().required(),
	BULLMQ_ATTEMPTS: Joi.number().default(3),
	BULLMQ_DELAY: Joi.number().default(2000),
	BULLMQ_REMOVE_ON_COMPLETE: Joi.number().default(100),
	BULLMQ_REMOVE_ON_FAIL: Joi.boolean().default(false),
	BULLMQ_BACKOFF_TYPE: Joi.string().valid('exponential', 'linear', 'fibonacci').default('exponential')
});
