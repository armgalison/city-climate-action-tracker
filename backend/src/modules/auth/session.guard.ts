import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { IS_PUBLIC } from './public.decorator.js';
import {
  type Session,
  SESSION_COOKIE,
  type SessionRequest,
} from './session.js';

/** Applied to every route, so a new route is closed until it is marked `@Public()`. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(
      IS_PUBLIC,
      [context.getHandler(), context.getClass()],
    );
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<SessionRequest>();
    const token = request.cookies[SESSION_COOKIE];
    if (!token) throw new UnauthorizedException();
    try {
      const { email } = await this.jwt.verifyAsync<Session>(token);
      request.session = { email };
    } catch {
      throw new UnauthorizedException();
    }
    return true;
  }
}
