import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const ctx = context.switchToHttp();
    const req: Request = ctx.getRequest();

    if (!req.headers.authorization) {
      throw new UnauthorizedException('Missing authorization header.');
    }

    req['user'] = {
      name: 'ITI',
      track: 'NestJS',
      intake: 46,
      role: req.headers['role'] ?? 'User',
    };

    return true;
  }
}