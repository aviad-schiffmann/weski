import React from 'react';
import { Hotel } from '../../types/hotels';
import './hotels-list.scss';

interface HotelsListProps {
  hotels: Hotel[];
  isLoading: boolean;
}

const HotelsList: React.FC<HotelsListProps> = ({ hotels, isLoading }) => {
  if (isLoading && hotels.length === 0) {
    return <div className="hotels-list__loading">Searching for hotels…</div>;
  }

  if (!isLoading && hotels.length === 0) {
    return <div className="hotels-list__empty">No hotels found</div>;
  }

  const sortedHotels = [...hotels].sort((a, b) => a.price - b.price);

  return (
    <div className="hotels-list">
      <h2>Available Hotels ({hotels.length})</h2>
      <div className="hotels-list__container">
        {sortedHotels.map((hotel, index) => (
          <div key={index} className="hotel-card">
            {(hotel.main_image ?? hotel.images?.[0]) && (
              <img
                className="hotel-card__image"
                src={hotel.main_image ?? hotel.images[0]}
                alt={hotel.hotel_name}
              />
            )}
            <div className="hotel-card__header">
              <h3 className="hotel-card__name">{hotel.hotel_name}</h3>
              <div className="hotel-card__stars" aria-label={`${hotel.rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i} className={i < hotel.rating ? 'star star--filled' : 'star star--empty'}>
                    ★
                  </span>
                ))}
              </div>
            </div>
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
      {isLoading && (
        <div className="hotels-list__loading-more">Loading more hotels…</div>
      )}
    </div>
  );
};

export default HotelsList;
