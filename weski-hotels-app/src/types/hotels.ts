// ── Common contract ──────────────────────────────────────────────────────────
// Every hotel-server client receives this request and returns HotelSearchResult[].

export interface HotelSearchRequest {
  start_date: string;   // ISO date, e.g. "2026-12-20"
  end_date: string;     // ISO date, e.g. "2026-12-27"
  group_size: number;
  ski_site: number;
}

export interface HotelSearchResult {
  hotel_name: string;
  number_of_people: number;
  price: number; // total price for the stay in USD
}

export interface Hotel extends HotelSearchResult {
        hotel_name: string,
        number_of_people: number,
        price: number;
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