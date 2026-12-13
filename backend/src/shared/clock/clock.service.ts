import { Injectable } from '@nestjs/common';

/** The only source of the current date, so tests can pin the year. */
@Injectable()
export class ClockService {
  currentYear() {
    return new Date().getUTCFullYear();
  }
}
