import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { parseEnv } from './env.js';
import { EnvService } from './env.service.js';

@Global()
@Module({
  imports: [
    // npm runs workspace scripts from backend/, and .env lives in the root.
    ConfigModule.forRoot({ envFilePath: '../.env', validate: parseEnv }),
  ],
  providers: [EnvService],
  exports: [EnvService],
})
export class EnvModule {}
