import { HotelAPIClient } from './hotelAPIClient';
import { HotelSearchRequest, HotelSearchResult } from '../types/hotels';

// ── Server A wire types ───────────────────────────────────────────────────────

interface ServerARequest {
  checkIn: string;
  checkOut: string;
  guests: number;
  city: string;
}

interface ServerAHotel {
  name: string;
  totalCost: number;
  maxOccupancy: number;
}

interface ServerAResponse {
  available_hotels: ServerAHotel[];
}

// ─────────────────────────────────────────────────────────────────────────────

export class ServerAClient extends HotelAPIClient {
  constructor(apiKey?: string) {
    super('https://api.server-a-hotels.com/v1', apiKey);
  }

  protected toServerRequest(request: HotelSearchRequest): ServerARequest {
    return {
      checkIn: request.start_date,
      checkOut: request.end_date,
      guests: request.group_size,
      city: String(request.ski_site),
    };
  }

  protected fromServerResponse(raw: unknown, groupSize: number): HotelSearchResult[] {
    const { available_hotels } = raw as ServerAResponse;
    return available_hotels.map((h) => ({
      hotel_name: h.name,
      number_of_people: groupSize,
      price: h.totalCost,
    }));
  }

  async searchHotels(request: HotelSearchRequest): Promise<HotelSearchResult[]> {
    const body = this.toServerRequest(request);
    const raw = await this.post<ServerAResponse>('/search', body);
    return this.fromServerResponse(raw, request.group_size);
  }
}
