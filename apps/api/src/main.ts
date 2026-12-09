import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { Env } from './config/env';
import { setupDocs } from './docs/setup-docs';

async function signalReady(server: unknown) {
  if (!process.env.NX_READY_SIGNAL_SOCKET) {
    return;
  }
  try {
    const load = new Function('s', 'return import(s)') as (
      s: string,
    ) => Promise<{ emitReadySignal(server: unknown): boolean }>;
    (await load('@nx/js/ready-signal')).emitReadySignal(server);
  } catch {
    return;
  }
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const config = app.get(ConfigService<Env, true>);
  const port = config.get('API_PORT', { infer: true });
  const docs = config.get('API_DOCS', { infer: true });
  if (docs) {
    setupDocs(app);
  }
  await app.listen(port);
  await signalReady(app.getHttpServer());
  Logger.log(`API disponible en http://localhost:${port}/${globalPrefix}`);
  if (docs) {
    Logger.log(`Documentación en http://localhost:${port}/docs`);
  }
}

bootstrap();
