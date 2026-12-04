import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { Button, Card, Modal } from "react-bootstrap";
import { Rating } from "react-simple-star-rating";
import { shortenNumber, calculateAverageRating } from "../Helpers";
import RatingWindow from "./RatingWindow";

export default function DiningHallCard(props) {
  const { location } = props;
  // Rating metrics
  const [averageRating, setAverageRating] = useState(null);
  const [totalRatings, setTotalRatings] = useState(0);
  const [summedRatings, setSummedRatings] = useState(0);
  const [showRatingWindow, setShowRatingWindow] = useState(false);
  const navigate = useNavigate();

  // On initial mount, set average rating, and round it to two decimal places
  useEffect(() => {
    setTotalRatings(location.num_ratings);
    setSummedRatings(location.sum_ratings);
  }, []);

  // Instantaneously update displayed average when, for example, a user's review submission changes the number of ratings
  useEffect(() => {
    if (totalRatings >= 1) {
      setAverageRating(calculateAverageRating(totalRatings, summedRatings));
    }
  }, [totalRatings]);

  function updateVisualRatingMetrics(newRating) {
    setTotalRatings(prev => prev + 1);
    setSummedRatings(prev => prev + newRating);
  }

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
            {props.user && (
            <Button
              variant="primary"
              className="flex-fill fw-semibold"
              onClick={() => {setShowRatingWindow(true)}}
            >
              Add Review
            </Button>
            )}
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
      <Modal
        show={showRatingWindow}
        onHide={() => setShowRatingWindow(false)}
        centered
        aria-labelledby="rating-window-title"
      >
        <Modal.Header closeButton />
        <Modal.Body>
          <RatingWindow location={location} onClose={() => setShowRatingWindow(false)} updateVisualRatingMetrics={updateVisualRatingMetrics} />
        </Modal.Body>
      </Modal>
    </>
  );
}