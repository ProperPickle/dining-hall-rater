import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import './Map.css';
import 'leaflet/dist/leaflet.css';
import { calculateAverageRating } from '../Helpers';
import { Rating } from 'react-simple-star-rating';

export default function Map({ locations, onMarkerClick }) {
  const uclaPosition = [34.07, -118.44]; // [latitude, longitude]

  return (
    <MapContainer center={uclaPosition} zoom={13} scrollWheelZoom={true}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {locations.map((location) => {
        if (!location.lat || !location.lng) return null;

        const averageRating =
          location.num_ratings >= 1
            ? Number(calculateAverageRating(location.num_ratings, location.sum_ratings))
            : null;

        return (
          <Marker
            position={[location.lat, location.lng]}
            key={location.location_id}
            eventHandlers={{ click: () => onMarkerClick(location.location_id) }}
          >
            <Popup>
              Welcome to {location.name}! <br />
              {location.address && (
                <>
                  <strong>Address: </strong>
                  {location.address}
                </>
              )}
              <br />
              {averageRating != null && (
                <div className="d-flex align-items-center gap-2 mb-2">
                  <Rating readonly allowFraction initialValue={averageRating} size={24} />
                  <span className="fw-semibold">{averageRating.toFixed(2)}</span>
                </div>
              )}
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}