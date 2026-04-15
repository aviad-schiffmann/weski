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
        console.log('[search] status:', response.status, 'x-weski-server:', response.headers.get('x-weski-server'));
        if (!response.ok || !response.body) {
          throw new Error(`HTTP error ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        const pump = (): Promise<void> =>
          reader.read().then(({ done, value }) => {
            if (done) {
              console.log('[pump] stream done, remaining buffer:', JSON.stringify(buffer));
              setIsLoading(false);
              return;
            }

            const chunk = decoder.decode(value, { stream: true });
            console.log('[pump] chunk:', JSON.stringify(chunk.slice(0, 120)));
            buffer += chunk;
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6).trim();
                if (!data) continue;
                try {
                  const batch = JSON.parse(data);
                  if (Array.isArray(batch)) {
                    console.log('[pump] parsed batch, size:', batch.length);
                    setHotels((prev) => [...prev, ...batch]);
                  } else {
                    console.log('[pump] data is not an array:', typeof batch, JSON.stringify(data).slice(0, 80));
                  }
                } catch (e) {
                  console.warn('[pump] JSON parse failed for:', JSON.stringify(data).slice(0, 80), e);
                }
              }
            }

            return pump();
          });

        return pump();
      })
      .catch((err) => {
        console.error('[search] fetch error:', err);
        setError(err instanceof Error ? err.message : 'Search failed');
        setIsLoading(false);
      });
  }, []);

  return { hotels, isLoading, error, search };
};
