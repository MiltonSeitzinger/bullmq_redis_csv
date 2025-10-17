import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, OpenAPIObject } from '@nestjs/swagger';
import { SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  
  const scope = configService.get('SCOPE');
  const port = configService.get('PORT');
  const prefix = configService.get('PREFIX');
  const version = configService.get('VERSION');


  if (scope !== 'production') {
    const docConfig = new DocumentBuilder()
      .setTitle('BullMQ CSV NestJS')
      .setDescription('API for BullMQ CSV NestJS')
      .setVersion(version)
      .build();
    
      const document = (): OpenAPIObject => SwaggerModule.createDocument(app, docConfig);
      SwaggerModule.setup('docs', app, document());
  }

  app.setGlobalPrefix(prefix);
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );
  app.enableCors();
  
  await app.listen(port);
  console.log(`Server is running on port ${port}`);
}
bootstrap();
