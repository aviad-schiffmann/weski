import { HotelAPIClient } from './hotelAPIClient';
import { HotelSearchRequest, HotelSearchResult } from '../types/hotels';

// ── Server B wire types ───────────────────────────────────────────────────────

interface ServerBRequest {
  query: {
  from_date: string;
  to_date: string;
  group_size: number;
  ski_site: number;
  };
}

interface ServerBHotel {
  HotelCode: string;
  HotelName: string;
  HotelDescriptiveContent: {
    Images: Array<{ URL: string; MainImage?: string }>;
  };
  HotelInfo: {
    Position: {
      Latitude: string;
      Longitude: string;
      Distances: Array<{ type: string; distance: string }>;
    };
    Rating: string;
    Beds: string;
  };
  PricesInfo: {
    AmountAfterTax: string;
    AmountBeforeTax: string;
  };
}

interface ServerBResponse {
  statusCode: number;
  body: {
    success: string;
    accommodations: ServerBHotel[];
  };
}

// ── Extended result for Server B ──────────────────────────────────────────────

export interface ServerBHotelResult extends HotelSearchResult {
  rating: number;
  beds: number;
  position: {
    latitude: number;
    longitude: number;
    distances: Array<{ type: string; distance: string }>;
  };
  images: string[];
  main_image: string | null;
}

// ─────────────────────────────────────────────────────────────────────────────

export class ServerBClient extends HotelAPIClient {
  constructor(apiKey?: string) {
    super('https://gya7b1xubh.execute-api.eu-west-2.amazonaws.com/default/HotelsSimulator', apiKey);
  }

  protected toServerRequest(request: HotelSearchRequest): ServerBRequest {
    return {
        query: {
        from_date: request.start_date,
        to_date: request.end_date,
        group_size: request.group_size,
        ski_site: request.ski_site,
      }
    }
  }

  protected fromServerResponse(raw: unknown, groupSize: number): ServerBHotelResult[] {
    const response = raw as ServerBResponse;
    // API Gateway may deliver body as a JSON string rather than a parsed object

    const body: ServerBResponse['body'] =
      typeof response.body === 'string' ? JSON.parse(response.body) : response.body;
    if (body?.success !== 'true') {
      console.error('[ServerB] API responded with success=false:', body);
      return [];
    }
    console.log(`[ServerB] API responded with ${JSON.stringify(body).slice(0, 500)}`);
    return body?.accommodations?.map((h) => {
      const mainImageEntry = h.HotelDescriptiveContent.Images.find(
        (img) => img.MainImage === 'True'
      );
      return {
        hotel_name: h.HotelName,
        number_of_people: groupSize,
        price: parseFloat(h.PricesInfo.AmountAfterTax),
        rating: parseInt(h.HotelInfo.Rating, 10),
        beds: parseInt(h.HotelInfo.Beds, 10),
        position: {
          latitude: parseFloat(h.HotelInfo.Position.Latitude),
          longitude: parseFloat(h.HotelInfo.Position.Longitude),
          distances: h.HotelInfo.Position.Distances,
        },
        images: h.HotelDescriptiveContent.Images.map((img) => img.URL),
        main_image: mainImageEntry?.URL ?? null,
      };
    });
  }

  async searchHotels(request: HotelSearchRequest): Promise<ServerBHotelResult[]> {
    const results: ServerBHotelResult[] = [];
    for await (const batch of this.searchHotelsStream(request)) {
      results.push(...batch);
    }
    return results;
  }

  /**
   * Fires one request per group_size (request.group_size … 10) in parallel
   * and yields each batch the moment its request settles, without waiting
   * for the rest.
   *
   * Uses a "race-and-replace" pattern: once a slot wins the race it is
   * swapped for a never-resolving promise so it cannot win again.
   */
  async *searchHotelsStream(request: HotelSearchRequest): AsyncGenerator<ServerBHotelResult[]> {
    const groupSizes = Array.from(
      { length: 10 - request.group_size + 1 },
      (_, i) => request.group_size + i
    );
    console.log('here 1')
    const PARKED = new Promise<never>(() => {});

    type Settled = { results: ServerBHotelResult[]; idx: number };

    const slots: Promise<Settled>[] = groupSizes.map((size, idx) => {
      const body = this.toServerRequest({ ...request, group_size: size });
      return this.post<ServerBResponse>('', body)
        .then((raw) => ({ results: this.fromServerResponse(raw, size) ?? [], idx }))
        .catch((err) => {
          console.error(`[ServerB] group_size=${size} failed:`, err?.message ?? err);
          return { results: [] as ServerBHotelResult[], idx };
        });
    });

    const racing: Promise<Settled>[] = [...slots];

    for (let remaining = groupSizes.length; remaining > 0; remaining--) {
      const { results, idx } = await Promise.race(racing);
      racing[idx] = PARKED as unknown as Promise<Settled>;
      if (results.length > 0) yield results;
    }
  }
}
