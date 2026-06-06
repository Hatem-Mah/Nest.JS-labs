import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const timeExecution = new Date().toISOString();
    const httpException =
      exception instanceof HttpException
        ? exception
        : new HttpException('Internal server error', 500);

    const status = httpException.getStatus();
    const payload = httpException.getResponse();

    if (
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      'errorCode' in payload
    ) {
      response.status(status).json(payload);
      return;
    }

    const errorMessage =
      typeof payload === 'string'
        ? payload
        : (payload as Record<string, unknown>).message ?? payload;

    response.status(status).json({
      error: errorMessage,
      errorCode: status,
      timeExecution,
      Errorstack: exception.stack,
    });
  }
}