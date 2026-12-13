import { Module } from '@nestjs/common';
import { ClockService } from './clock/clock.service.js';

/** Stateless services reused by several feature modules, which import this module. */
@Module({
  providers: [ClockService],
  exports: [ClockService],
})
export class SharedModule {}
