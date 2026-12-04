/* Leaflet is a great map library */

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import './Map.css';
import 'leaflet/dist/leaflet.css';
import { calculateAverageRating } from '../Helpers';
import { Rating } from 'react-simple-star-rating';
import DiningHallPopup from './DiningHallPopup.tsx'

export default function Map({ locations, onMarkerClick, user }) {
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
                <DiningHallPopup location={location} user={user} />
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}