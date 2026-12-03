import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { Button, Card } from "react-bootstrap";
import { Rating } from "react-simple-star-rating";
import { shortenNumber, calculateAverageRating } from "../Helpers";

export default function DiningHallCard({onSpecialClick, location, signedIn }) {
  // Rating metrics
  const [averageRating, setAverageRating] = useState(null);
  const [totalRatings, setTotalRatings] = useState(0);
  const navigate = useNavigate();

  // On initial mount, set average rating, and round it to two decimal places
  useEffect(() => {
    if (location.num_ratings >= 1) {
      setTotalRatings(location.num_ratings);
      setAverageRating(calculateAverageRating(location.num_ratings, location.sum_ratings));
    }
  }, []);

  return (
    <>
      <Card className="dining-hall-card">
        <Card.Img variant="top" src={location.image} className="rounded-top" style = {{height:'180px', objectFit:'cover'}}/>
        <Card.Body>
          <Card.Title>{location.name}</Card.Title>
          <Card.Text>{location.description}</Card.Text>
          <Card.Text>{totalRatings ? `Number of ratings: ${shortenNumber(totalRatings)}` : "No ratings yet!"}</Card.Text>
          <div className="d-flex align-items-center gap-2 mb-2">
            <Rating readonly allowFraction initialValue={averageRating ?? 0} size={40} />
            {averageRating != null && (
              <span className="fw-semibold">{averageRating.toFixed(2)}</span>
            )}
          </div>
          <div className="d-flex gap-2">
            {!signedIn && <Button variant="primary" size="lg" className="flex-fill fw-semibold" onClick={() => navigate('/signup')}>Add Review</Button> 
          || signedIn && <Button variant="primary" size="lg" className="flex-fill fw-semibold" onClick={() => {onSpecialClick(location.location_id);} }>Add Review</Button>}
            <Button
              variant="outline-primary"
              className="flex-fill fw-semibold"
              onClick={() => navigate(`/dining-halls/${location.location_id}`)}
            >
              View Reviews
            </Button>
          </div>
        </Card.Body>
      </Card>
    </>
  );
}

