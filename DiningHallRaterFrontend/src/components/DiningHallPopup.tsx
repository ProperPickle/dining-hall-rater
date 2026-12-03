import './DiningHallPopup.css';
import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { Rating } from 'react-simple-star-rating';
import { calculateAverageRating, shortenNumber } from '../Helpers';

interface DiningHallPopupProps {
    location: {
        address: string;
        description: string;
        image: string;
        lat: number;
        lng: number;
        location_id: number;
        name: string;
        num_ratings: number;
        sum_ratings: number;
    }
}

const DiningHallPopup = ({location: {num_ratings, sum_ratings, image, name, address, description, location_id}}: DiningHallPopupProps) => {
    const [rating, setRating] = useState(0);
    const averageRating = num_ratings > 0
        ? calculateAverageRating(num_ratings, sum_ratings)
        : null;

    const handleRating = (rate: number) => {
        setRating(rate);
    };

    return (
        <article className="dininghall-info-window">
            <img className="dininghall-info-image" src={image} alt={name} />
            <div className="dininghall-info-content">
                <h2>{location_id}</h2>
                <h2 className="dininghall-info-name">{name}</h2>
                {address && <p className="dininghall-info-address">{address}</p>}
                {description && <p className="dininghall-info-description">{description}</p>}
                <p className="dininghall-info-rating">
                    <strong>Average rating: </strong>
                    {averageRating === null ? 'No ratings yet' : `${averageRating} / 5`}
                </p>
                {num_ratings > 0 && (
                    <p className="dininghall-info-rating-count">
                        {shortenNumber(num_ratings)} {num_ratings === 1 ? 'rating' : 'ratings'}
                    </p>
                )}
                <div className="d-flex flex-column align-items-center gap-3">
                    <Rating onClick={handleRating} initialValue={rating} />
                    <Button variant="primary" size="lg" className="w-100 fw-semibold">
                        Add Review
                    </Button>
                </div>
            </div>
        </article>
    );
}

export default DiningHallPopup;