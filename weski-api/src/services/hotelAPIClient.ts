import { BaseAPIClient } from './baseAPIClient';
import { HotelSearchRequest, HotelSearchResult } from '../types/hotels';

/**
 * Abstract base for any hotel-search server.
 *
 * Subclasses implement:
 *   - toServerRequest  – map the common request to this server's wire format
 *   - fromServerResponse – map this server's wire response to HotelSearchResult[]
 *   - searchHotels – perform the actual HTTP call
 */
export abstract class HotelAPIClient extends BaseAPIClient {
  /** Convert the common request to this server's expected input shape. */
  protected abstract toServerRequest(request: HotelSearchRequest): unknown;

  /** Convert this server's raw response to the common output shape. */
  protected abstract fromServerResponse(raw: unknown, numberOfPeople: number): HotelSearchResult[];

  /** Search hotels on this server and return normalised results. */
  abstract searchHotels(request: HotelSearchRequest): Promise<HotelSearchResult[]>;
}
