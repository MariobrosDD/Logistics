import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { Env } from './config/env';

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
  const port = app
    .get(ConfigService<Env, true>)
    .get('API_PORT', { infer: true });
  await app.listen(port);
  await signalReady(app.getHttpServer());
  Logger.log(`API disponible en http://localhost:${port}/${globalPrefix}`);
}

bootstrap();
