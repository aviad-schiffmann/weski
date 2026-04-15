import React, { useMemo } from 'react';
import { useSSE } from '../hooks/useSSE';
import HotelsList from './hotels-list/hotels-list';
import { HotelSearchResult } from '../types/hotels';

const SSEComponent: React.FC = () => {
  const { events, isLoading, isConnected, error } = useSSE('http://localhost:3000/events');

  // Parse hotel data from events
  const hotels = useMemo<HotelSearchResult[]>(() => {
    return events
      .map((event) => {
        try {
          return JSON.parse(event.data) as HotelSearchResult;
        } catch {
          return null;
        }
      })
      .filter((hotel): hotel is HotelSearchResult => hotel !== null);
  }, [events]);

  return (
    <div>
      <div>
        <h2>Search Status</h2>
        <p>
          Status: {isLoading ? 'Connecting…' : isConnected ? 'Connected' : 'Disconnected'}
        </p>
        {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      </div>
      <HotelsList hotels={hotels} isLoading={isLoading} />
    </div>
  );
};

export default SSEComponent;