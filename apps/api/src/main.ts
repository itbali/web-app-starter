import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Logger as PinoLogger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { SentryService, SentryInterceptor } from './modules/sentry';
import { validateEnv } from './config/env.config';

async function bootstrap() {
  const env = validateEnv();

  // Initialize Sentry before NestJS bootstrap
  const sentryService = new SentryService();
  sentryService.init();

  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // Use Pino as the application logger
  app.useLogger(app.get(PinoLogger));

  app.enableCors({
    origin: env.WEB_URL,
    credentials: true,
  });

  app.setGlobalPrefix('api', { exclude: ['health'] });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Use the SentryService instance from the DI container
  const appSentryService = app.get(SentryService);
  app.useGlobalFilters(new HttpExceptionFilter(appSentryService));
  app.useGlobalInterceptors(
    new TransformInterceptor(),
    new SentryInterceptor(appSentryService),
  );

  // Swagger / OpenAPI setup
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Web App API')
    .setDescription('API documentation for the Web App backend')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your session token',
      },
      'bearer',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(env.PORT);

  const logger = new Logger('Bootstrap');
  logger.log(`API running on http://localhost:${env.PORT}`);
  logger.log(`Swagger docs at http://localhost:${env.PORT}/api/docs`);
}

bootstrap();
