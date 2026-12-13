import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { apiError } from '../../shared/errors/api-errors.js';
import { AdminUser } from './entities/admin-user.entity.js';
import { hashPassword, verifyPassword } from './password.js';
import type { Session } from './session.js';

// Checked when the email is unknown, so both failures take the same time.
const decoyHash = await hashPassword('decoy');

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(AdminUser)
    private readonly admins: Repository<AdminUser>,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    const admin = await this.admins.findOneBy({ email: email.toLowerCase() });
    const matches = await verifyPassword(
      password,
      admin?.passwordHash ?? decoyHash,
    );
    if (!admin || !matches) {
      throw new UnauthorizedException(
        apiError('INVALID_CREDENTIALS', 'Wrong email or password'),
      );
    }
    const session: Session = { email: admin.email };
    return { session, token: await this.jwt.signAsync(session) };
  }
}
