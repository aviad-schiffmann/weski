import { useEffect, useState } from 'react';

export interface SSEEvent {
  data: string;
  type: string;
  id: string;
}

export interface UseSSEResult {
  events: SSEEvent[];
  isLoading: boolean;
  isConnected: boolean;
  error: string | null;
}

export const useSSE = (url: string): UseSSEResult => {
  const [events, setEvents] = useState<SSEEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const eventSource = new EventSource(url);

    setIsLoading(true);
    setIsConnected(false);
    setError(null);

    eventSource.onopen = () => {
      setIsLoading(false);
      setIsConnected(true);
    };

    eventSource.onmessage = (event) => {
      setEvents((prev) => [
        ...prev,
        {
          data: event.data,
          type: event.type || 'message',
          id: event.lastEventId || '',
        },
      ]);
    };

    eventSource.onerror = (err) => {
      setIsLoading(false);
      setIsConnected(false);
      setError('SSE connection failed');
      console.error('SSE error:', err);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [url]);

  return { events, isLoading, isConnected, error };
};