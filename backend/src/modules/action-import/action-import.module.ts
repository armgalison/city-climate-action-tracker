import { Module } from '@nestjs/common';
import { ActionImportController } from './action-import.controller.js';
import { ActionImportService } from './action-import.service.js';

/** Extracts an action draft from free text with the LLM. Saves nothing. */
@Module({
  controllers: [ActionImportController],
  providers: [ActionImportService],
})
export class ActionImportModule {}
