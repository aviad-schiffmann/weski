import React from 'react';
import HotelsList from './hotels-list/hotels-list';
import { Hotel } from '../types/hotels';

interface SSEComponentProps {
  hotels: Hotel[];
  isLoading: boolean;
  error: string | null;
}

const SSEComponent: React.FC<SSEComponentProps> = ({ hotels, isLoading, error }) => {
  return (
    <div>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      <HotelsList hotels={hotels} isLoading={isLoading} />
    </div>
  );
};

export default SSEComponent;
