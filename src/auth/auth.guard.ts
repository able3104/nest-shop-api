// auth.guard.ts

import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Observable } from 'rxjs';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return false;
    }

    const [type, token] = authHeader?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) {
      return false;
    }

    try {
      const payload = this.jwtService.verify(token, { secret: 'SECRET_KEY' });

      request['user'] = { id: payload.id, username: payload.username };
      request.headers['Authorization'] = payload.id.toString(); // Add user to headers for consistency

      return true;
    } catch (error) {
      return false;
    }
  }
}
