import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnvService } from '../../core/config/env.service.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AdminUser } from './entities/admin-user.entity.js';
import { SESSION_SECONDS } from './session.js';
import { SessionGuard } from './session.guard.js';

/** City Admin sign-in and the guard that protects every non-public route. */
@Module({
  imports: [
    TypeOrmModule.forFeature([AdminUser]),
    JwtModule.registerAsync({
      inject: [EnvService],
      useFactory: (env: EnvService) => ({
        secret: env.get('JWT_SECRET'),
        signOptions: { expiresIn: SESSION_SECONDS },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, { provide: APP_GUARD, useClass: SessionGuard }],
})
export class AuthModule {}
