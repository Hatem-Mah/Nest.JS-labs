import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { Request } from 'express';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const ctx = context.switchToHttp();
    const req: Request = ctx.getRequest();
    const requiredRoles = this.reflector.get<string[]>('ROLES', context.getHandler()) ?? [];
    const requestRole = req.headers['role'];

    if (requiredRoles.length > 0 && (!requestRole || !requiredRoles.includes(String(requestRole)))) {
      throw new ForbiddenException('You do not have the required role.');
    }

    return true;
  }
}