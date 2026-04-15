import React from 'react';
import { HotelSearchResult } from '../../types/hotels';
import './hotels-list.scss';

interface HotelsListProps {
  hotels: HotelSearchResult[];
  isLoading: boolean;
}

const HotelsList: React.FC<HotelsListProps> = ({ hotels, isLoading }) => {
  if (isLoading && hotels.length === 0) {
    return <div className="hotels-list__loading">Loading hotels...</div>;
  }

  if (hotels.length === 0) {
    return <div className="hotels-list__empty">No hotels found</div>;
  }

  return (
    <div className="hotels-list">
      <h2>Available Hotels</h2>
      <div className="hotels-list__container">
        {hotels.map((hotel, index) => (
          <div key={index} className="hotel-card">
            <h3 className="hotel-card__name">{hotel.hotel_name}</h3>
            <div className="hotel-card__details">
              <p>
                <span className="hotel-card__label">Guests:</span>
                <span className="hotel-card__value">{hotel.number_of_people}</span>
              </p>
              <p>
                <span className="hotel-card__label">Price:</span>
                <span className="hotel-card__value">${hotel.price.toFixed(2)}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HotelsList;
