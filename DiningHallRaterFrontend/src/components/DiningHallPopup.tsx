import './DiningHallPopup.css';
import { useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import { Rating } from 'react-simple-star-rating';
import { calculateAverageRating, shortenNumber } from '../Helpers';
import RatingWindow from "./RatingWindow";


interface DiningHallPopupProps {
    user: {
        user_id: number;
        name: string;
        email: string;
    } | null;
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

const DiningHallPopup = (props: DiningHallPopupProps) => {
    const {location} = props;
    const [showRatingWindow, setShowRatingWindow] = useState(false);
    const {num_ratings, sum_ratings, image, name, address, description} = location;
    const averageRating = num_ratings > 0
        ? calculateAverageRating(num_ratings, sum_ratings)
        : null;


    return (
        <div className="dininghall-info-window">
            <img className="dininghall-info-image" src={image} alt={name} />
            <div className="dininghall-info-content">
                <h2 className="dininghall-info-name">{name}</h2>
                {address && <p className="dininghall-info-address">{address}</p>}
                {description && <p className="dininghall-info-description">{description}</p>}
                {num_ratings > 0 && (
                    <p className="dininghall-info-rating-count">
                        {shortenNumber(num_ratings)} {num_ratings === 1 ? 'rating' : 'ratings'}
                    </p>
                )}
                <div className="d-flex flex-column align-items-center gap-3">
                    <div className="d-flex align-items-center gap-2 mb-2">
                    <Rating readonly allowFraction initialValue={averageRating ?? 0} size={40} />
                    {averageRating != null && (
                    <span className="fw-semibold">{averageRating.toFixed(2)}</span>
                    )}
                </div>
                {props.user && (
                    <Button
                        variant="primary"
                        size="lg"
                        className="w-100 fw-semibold"
                        onClick={() => setShowRatingWindow(true)}
                    >
                        Add Review
                    </Button>
                )}
                </div>
            </div>
            <Modal
                show={showRatingWindow}
                onHide={() => setShowRatingWindow(false)}
                centered
                aria-labelledby="rating-window-title"
            >
                <Modal.Header closeButton />
                <Modal.Body>
                    <RatingWindow location={location} onClose={() => setShowRatingWindow(false)} updateVisualRatingMetrics={() => {}}/>
                </Modal.Body>
            </Modal>
        </div>
    );
}

export default DiningHallPopup;