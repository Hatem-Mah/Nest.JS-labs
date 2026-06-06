import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const startedAt = Date.now();

    console.log(`[Logger] ${req.method} ${req.originalUrl} - before`);

    res.on('finish', () => {
      console.log(
        `[Logger] ${req.method} ${req.originalUrl} ${res.statusCode} - ${Date.now() - startedAt}ms`,
      );
    });

    next();
  }
}