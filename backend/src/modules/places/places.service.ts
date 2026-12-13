import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { setTimeout as sleep } from 'node:timers/promises';
import { EnvService } from '../../core/config/env.service.js';
import { apiError } from '../../shared/errors/api-errors.js';
import { parsePlaces } from './nominatim.js';
import type { Place } from './place.js';

const REQUEST_INTERVAL_MS = 1000;
const REQUEST_TIMEOUT_MS = 10_000;
const CACHE_SIZE = 200;

/**
 * Searches cities in Nominatim within its usage policy: at most one request per
 * second for the whole application, cached answers and an own user agent.
 * https://operations.osmfoundation.org/policies/nominatim/
 *
 * Both the pace and the cache live in this process. Running several instances
 * needs a shared limit, or another provider.
 */
@Injectable()
export class PlacesService {
  private readonly logger = new Logger(PlacesService.name);
  private readonly cache = new Map<string, Promise<Place[]>>();
  private nextTurn: Promise<unknown> = Promise.resolve();

  constructor(private readonly env: EnvService) {}

  search(query: string, language: string) {
    const key = `${language}:${query.toLowerCase()}`;
    const cached = this.cache.get(key);
    if (cached) return cached;

    const places = this.request(query, language).catch((error: unknown) => {
      this.cache.delete(key);
      this.logger.error('Place search failed', error);
      throw new BadGatewayException(
        apiError('PLACES_UNAVAILABLE', 'The map search did not answer'),
      );
    });
    this.cache.set(key, places);
    if (this.cache.size > CACHE_SIZE) {
      const [oldest] = this.cache.keys();
      this.cache.delete(oldest);
    }
    return places;
  }

  private async request(query: string, language: string) {
    const turn = this.nextTurn;
    this.nextTurn = turn.then(() => sleep(REQUEST_INTERVAL_MS));
    await turn;

    const url = new URL('search', `${this.env.get('NOMINATIM_URL')}/`);
    url.search = new URLSearchParams({
      q: query,
      format: 'jsonv2',
      featureType: 'city',
      limit: '5',
      polygon_geojson: '1',
      // Degrees. Enough detail for the size at which the outline is drawn.
      polygon_threshold: '0.002',
      'accept-language': language,
    }).toString();

    const response = await fetch(url, {
      headers: { 'User-Agent': this.env.get('OSM_USER_AGENT') },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Nominatim answered ${response.status}`);
    return parsePlaces(await response.json());
  }
}
