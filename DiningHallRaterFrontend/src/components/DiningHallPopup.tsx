/* [GenAI Use] Prompt: "How would I have this dininghallpopup component display the information about the dining hall, the image, and the average rating?*/
/* [GenAI Use] Prompt: "Can we have the portion of the image we can see be more to the left? */
/* [GenAI Use] Prompt: "Does the Add Review button actually do anything?" */
/* [GenAI Use] Prompt: "How would I implement the rating and button structure we have in DiningHallCard in DiningHallPopup (attatched a snippit of DiningHallCard.tsx) */
/* [GenAI Use] LLM Response Start
    * DiningHallPopup.css was made primarily with GenAI, for stylistic purposes *
   You can structure your DiningHallPopup component as a small information card that displays three main things:
        Dining hall information – Name, location, description, and hours.
        Dining hall image – A picture of the dining hall or its food.
        Average rating – A star rating and numerical average (e.g., 4.5/5).
   [...]
   [GenAI Use] LLM Response End 
   [GenAI Use] Reflection: Copilot was really helpful in putting together an idea of how to structure my component. Finding design schemes I liked in other sections of the code, and having GenAI explain how to modify it to fit my needs was also quite helpful. I had suspicions about things not working the way I expected based on reading the code, so having GenAI trace though and verify was very helpful. Most of the implementation was done by me, with inspiration from a previous project I'd worked on with leaflet markers, GenAI was helpful in putting together the CSS.
   */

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