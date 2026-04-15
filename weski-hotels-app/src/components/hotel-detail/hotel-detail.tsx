import React from 'react';
import { Hotel } from '../../types/hotels';
import './hotel-detail.scss';

interface HotelDetailProps {
  hotel: Hotel;
}

const HotelDetail: React.FC<HotelDetailProps> = ({ hotel }) => {
  return (
    <div className="hotel-detail">
      {/* Image Section */}
      {hotel.main_image && (
        <div className="hotel-detail__image-container">
          <img
            src={hotel.main_image}
            alt={hotel.hotel_name}
            className="hotel-detail__image"
          />
        </div>
      )}

      {/* Header Section */}
      <div className="hotel-detail__header">
        <h3 className="hotel-detail__name">{hotel.hotel_name}</h3>
        <div className="hotel-detail__rating">
          <span className="hotel-detail__rating-stars">
            {'⭐'.repeat(Math.round(hotel.rating))}
          </span>
          <span className="hotel-detail__rating-value">{hotel.rating.toFixed(1)}</span>
        </div>
      </div>

      {/* Main Details Section */}
      <div className="hotel-detail__content">
        <div className="hotel-detail__info-grid">
          <div className="hotel-detail__info-item">
            <span className="hotel-detail__label">Price:</span>
            <span className="hotel-detail__value price">${hotel.price.toFixed(2)}</span>
          </div>
          <div className="hotel-detail__info-item">
            <span className="hotel-detail__label">Beds:</span>
            <span className="hotel-detail__value">{hotel.beds}</span>
          </div>
          <div className="hotel-detail__info-item">
            <span className="hotel-detail__label">Guests:</span>
            <span className="hotel-detail__value">{hotel.number_of_people}</span>
          </div>
        </div>

        {/* Location Section */}
        {hotel.position && (
          <div className="hotel-detail__location">
            <h4 className="hotel-detail__section-title">Location</h4>
            <div className="hotel-detail__coordinates">
              <p>
                <span className="hotel-detail__label">Coordinates:</span>
                <span className="hotel-detail__value">
                  {hotel.position.latitude.toFixed(4)}, {hotel.position.longitude.toFixed(4)}
                </span>
              </p>
            </div>
            {hotel.position.distances && hotel.position.distances.length > 0 && (
              <div className="hotel-detail__distances">
                <span className="hotel-detail__label">Nearby:</span>
                <ul className="hotel-detail__distance-list">
                  {hotel.position.distances.map((distance, index) => (
                    <li key={index} className="hotel-detail__distance-item">
                      {distance.type}: {distance.distance}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Gallery Section */}
        {hotel.images && hotel.images.length > 0 && (
          <div className="hotel-detail__gallery">
            <h4 className="hotel-detail__section-title">Gallery</h4>
            <div className="hotel-detail__images-grid">
              {hotel.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`${hotel.hotel_name} - Image ${index + 1}`}
                  className="hotel-detail__gallery-image"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HotelDetail;
