import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

/** Opens a route to Public Viewers. Every other route needs a session. */
export const Public = () => SetMetadata(IS_PUBLIC, true);
