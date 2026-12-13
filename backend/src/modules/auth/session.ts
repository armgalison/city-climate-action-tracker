import { ApiProperty } from '@nestjs/swagger';
import type { FastifyRequest } from 'fastify';

export const SESSION_COOKIE = 'session';
export const SESSION_SECONDS = 8 * 60 * 60;

/** What the session token carries, and what `GET /auth/me` returns. */
export class Session {
  @ApiProperty({ example: 'admin@example.com' })
  email: string;
}

/** A request after `SessionGuard`, which sets `session` on non-public routes. */
export type SessionRequest = FastifyRequest & { session?: Session };
