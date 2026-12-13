import { BadRequestException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { apiError } from '../../shared/errors/api-errors.js';

export const MAX_MAP_BYTES = 2 * 1024 * 1024;

const PNG_SIGNATURE = Buffer.from('89504e470d0a1a0a', 'hex');

/** Decodes base64 and accepts only a PNG within the size limit. */
export function parseMapImage(base64: string) {
  const image = Buffer.from(base64, 'base64');
  const isPng = image.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE);
  if (!isPng || image.length > MAX_MAP_BYTES) {
    throw new BadRequestException(
      apiError('INVALID_MAP_IMAGE', 'mapImage must be a PNG of at most 2 MB'),
    );
  }
  return image;
}

export function mapVersion(image: Buffer) {
  return createHash('sha256').update(image).digest('hex').slice(0, 12);
}
