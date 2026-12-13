import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import {
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { FastifyReply } from 'fastify';
import { EnvService } from '../../core/config/env.service.js';
import {
  ApiErrors,
  INVALID_FIELDS,
} from '../../shared/errors/api-errors.decorator.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { Public } from './public.decorator.js';
import {
  Session,
  SESSION_COOKIE,
  SESSION_SECONDS,
  type SessionRequest,
} from './session.js';

@ApiTags('Session')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly env: EnvService,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Sign in',
    description: 'Sets the session in an `httpOnly` cookie that lasts 8 hours.',
  })
  @ApiOkResponse({ type: Session })
  @ApiErrors({ 400: [INVALID_FIELDS], 401: ['INVALID_CREDENTIALS'] })
  async login(
    @Body() { email, password }: LoginDto,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    const { session, token } = await this.auth.login(email, password);
    reply.setCookie(SESSION_COOKIE, token, {
      ...this.cookieOptions(),
      maxAge: SESSION_SECONDS,
    });
    return session;
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  @ApiOperation({ summary: 'Sign out' })
  @ApiNoContentResponse({ description: 'The cookie was removed.' })
  logout(@Res({ passthrough: true }) reply: FastifyReply) {
    reply.clearCookie(SESSION_COOKIE, this.cookieOptions());
  }

  @Get('me')
  @ApiOperation({ summary: 'Get the admin who is signed in' })
  @ApiOkResponse({ type: Session })
  me(@Req() request: SessionRequest) {
    return request.session;
  }

  private cookieOptions() {
    return {
      path: '/api',
      httpOnly: true,
      sameSite: 'lax',
      secure: this.env.get('NODE_ENV') === 'production',
    } as const;
  }
}
