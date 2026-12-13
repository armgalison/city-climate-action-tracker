import { Controller, Get, Param } from '@nestjs/common';
import { Public } from '../auth/public.decorator.js';
import { ProgressService } from './progress.service.js';

@Controller('cities/:slug/progress')
export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  @Public()
  @Get()
  find(@Param('slug') slug: string) {
    return this.progress.forCity(slug);
  }
}
