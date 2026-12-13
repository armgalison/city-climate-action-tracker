import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ActionImportService } from './action-import.service.js';
import { ExtractActionDto } from './dto/extract-action.dto.js';

@Controller('action-drafts')
export class ActionImportController {
  constructor(private readonly actionImport: ActionImportService) {}

  /** 200 and not 201: a draft is returned, never stored. */
  @Post()
  @HttpCode(200)
  extract(@Body() { text }: ExtractActionDto) {
    return this.actionImport.extract(text);
  }
}
