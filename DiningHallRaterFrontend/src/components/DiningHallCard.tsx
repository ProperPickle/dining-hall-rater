import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { Button, Card } from "react-bootstrap";
import { Rating } from "react-simple-star-rating";
import { shortenNumber, calculateAverageRating } from "../Helpers";
import DiningHallPopup from './DiningHallPopup.tsx'

export default function DiningHallCard({ location }) {
  // Rating metrics
  const [averageRating, setAverageRating] = useState(null);
  const [totalRatings, setTotalRatings] = useState(0);
  const [isReviewVisible, setIsReviewVisible] = useState<boolean>(false);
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
      <div style={{
        position: 'fixed', // Or 'absolute' to position relative to a parent
        top: '120px',
        right: '20px',
        zIndex: 9999,
        backgroundColor: '#000000',
        color: '#fff',
        padding: '8px 16px',
        borderRadius: '8px',  
      }}>

        {isReviewVisible && <DiningHallPopup location={{
          address: location.address,
          description: location.description,
          image: location.image,
          lat: location.lat,
          lng: location.lng,
          location_id: location.location_id,
          name: location.name,
          num_ratings: location.num_ratings,
          sum_ratings: location.sum_ratings,
}} />}
        
      </div>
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
            {false && <Button variant="primary" size="lg" className="flex-fill fw-semibold" onClick={() => navigate('/signup')}>Add Review</Button> 
          || true && <Button variant="primary" size="lg" className="flex-fill fw-semibold" onClick={() => { setIsReviewVisible(true); console.log("arfarfarf");}}>Add Review</Button>}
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

