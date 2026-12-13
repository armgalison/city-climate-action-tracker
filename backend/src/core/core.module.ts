import { createAnthropic } from '@ai-sdk/anthropic';
import { AiModule } from '@nestjs/ai';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { buildDataSourceOptions } from '../database/data-source-options.js';
import { EnvModule } from './config/env.module.js';
import { EnvService } from './config/env.service.js';
import { HealthController } from './health/health.controller.js';

/** App-wide infrastructure: environment, database and LLM. Imported once, by AppModule. */
@Module({
  imports: [
    EnvModule,
    TypeOrmModule.forRootAsync({
      inject: [EnvService],
      useFactory: (env: EnvService) =>
        buildDataSourceOptions({
          DB_HOST: env.get('DB_HOST'),
          DB_PORT: env.get('DB_PORT'),
          DB_USER: env.get('DB_USER'),
          DB_PASSWORD: env.get('DB_PASSWORD'),
          DB_NAME: env.get('DB_NAME'),
        }),
    }),
    AiModule.forRootAsync({
      isGlobal: true,
      inject: [EnvService],
      useFactory: (env: EnvService) => {
        // The key is only read on a call, so the app starts without one.
        const anthropic = createAnthropic({
          apiKey: env.get('ANTHROPIC_API_KEY'),
        });
        return {
          models: { default: anthropic(env.get('ANTHROPIC_MODEL')) },
          defaults: { timeout: '30s', retry: { attempts: 2 } },
        };
      },
    }),
  ],
  controllers: [HealthController],
})
export class CoreModule {}
