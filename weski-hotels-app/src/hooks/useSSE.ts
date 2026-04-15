import { useCallback, useState } from 'react';
import { Hotel, HotelSearchRequest } from '../types/hotels';

export interface UseHotelSearchResult {
  hotels: Hotel[];
  isLoading: boolean;
  error: string | null;
  search: (params: HotelSearchRequest) => void;
}

export const useHotelSearch = (): UseHotelSearchResult => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback((params: HotelSearchRequest) => {
    setHotels([]);
    setIsLoading(true);
    setError(null);

    const body = JSON.stringify({
      query: {
        ski_site: params.ski_site,
        from_date: params.start_date,
        to_date: params.end_date,
        group_size: params.group_size,
      },
    });

    fetch('http://localhost:3000/hotels/search/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    })
      .then((response) => {
        if (!response.ok || !response.body) {
          throw new Error(`HTTP error ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        const pump = (): Promise<void> =>
          reader.read().then(({ done, value }) => {
            if (done) {
              setIsLoading(false);
              return;
            }

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6).trim();
                if (!data) continue;
                try {
                  const batch = JSON.parse(data);
                  if (Array.isArray(batch)) {
                    setHotels((prev) => [...prev, ...batch]);
                  }
                } catch {
                  // ignore malformed lines
                }
              }
            }

            return pump();
          });

        return pump();
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Search failed');
        setIsLoading(false);
      });
  }, []);

  return { hotels, isLoading, error, search };
};
