import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Response } from 'express';
import { catchError, map, Observable, throwError } from 'rxjs';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const skipResponseFormat = this.reflector.getAllAndOverride<boolean>(
      'SKIP_RESPONSE_FORMAT',
      [context.getHandler(), context.getClass()],
    );

    if (skipResponseFormat) {
      return next.handle();
    }

    const ctx = context.switchToHttp();
    const res: Response = ctx.getResponse();
    const startedAt = Date.now();
    const timeExecution = new Date().toISOString();

    return next.handle().pipe(
      map((data) => ({
        message: data,
        responseCode: res.statusCode,
        timeExecution,
        duration: `${Date.now() - startedAt}ms`,
      })),
      catchError((error: unknown) => {
        const httpError =
          error instanceof HttpException
            ? error
            : new HttpException('Internal server error', HttpStatus.INTERNAL_SERVER_ERROR);

        const response = httpError.getResponse();
        const errorMessage =
          typeof response === 'string'
            ? response
            : (response as Record<string, unknown>).message ?? response;

        return throwError(
          () =>
            new HttpException(
              {
                error: errorMessage,
                errorCode: httpError.getStatus(),
                timeExecution,
                Errorstack: httpError.stack,
              },
              httpError.getStatus(),
            ),
        );
      }),
    );
  }
}