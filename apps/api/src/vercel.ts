import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import type { IncomingMessage, ServerResponse } from 'http';
import { AppModule } from './app.module';
import { loadConfig } from './config/app-config';
import { configureApp } from './main';

let cachedHandlerPromise: Promise<(req: IncomingMessage, res: ServerResponse) => unknown> | null = null;

function getHandler() {
  if (!cachedHandlerPromise) {
    cachedHandlerPromise = (async () => {
      const config = loadConfig();
      const app = await NestFactory.create<NestExpressApplication>(AppModule, {
        logger: ['error', 'warn'],
      });
      app.set('trust proxy', 1);
      configureApp(app, config.corsOrigin);
      await app.init();
      return app.getHttpAdapter().getInstance() as (
        req: IncomingMessage,
        res: ServerResponse,
      ) => unknown;
    })();
  }
  return cachedHandlerPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const expressApp = await getHandler();
  return expressApp(req, res);
}
