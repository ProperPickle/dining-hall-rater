import { useState } from "react";
import { Button } from 'react-bootstrap';
import { Rating } from 'react-simple-star-rating';

interface RatingWindowPopupProps {
    onClose: () => void;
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
    updateVisualRatingMetrics: (newRating: number) => void;
}
export default function RatingWindow({location: {location_id}, onClose, updateVisualRatingMetrics}: RatingWindowPopupProps) {
	const [rating, setRating] = useState(0);
	const [text, setText] = useState("");

    const handleRating = (rate: number) => {
        setRating(rate);
    };

    async function handleRatingSubmission() {
        try {
            // Database call
            const postReviewResult = await fetch("/api/auth/reviews", {
                method: "POST",
                credentials: "include",
                body: JSON.stringify({
                    rating,
                    textContent: text,
                    locationId: location_id
                }),
                headers: {
                "Content-Type": "application/json"
                }
            });
            const postReviewResultJSON = await postReviewResult.json();

            if (!postReviewResult.ok) {
                throw new Error(postReviewResultJSON.message || 'Failed to post review');
            }

            onClose();
            updateVisualRatingMetrics(rating);
        } catch (postReviewError) {
            alert("An unexpected error ocurred while trying to post your review. Please check the console log for more details.");
            console.error("An unexpected error occurred while posting the review.", postReviewError);
        }
    }

	return (
		<div
			className="rating-window"
		>
			<h2 id="rating-window-title">Rate your dining experience</h2>

			<div className="d-flex flex-column align-items-center gap-3">
                <Rating onClick={handleRating} initialValue={rating} />
                <Button variant="primary" size="lg" className="w-100 fw-semibold" onClick={handleRatingSubmission}>
                    Submit Review
                </Button>
            </div>

			<label htmlFor="rating-text">Your review</label>
			<textarea
				id="rating-text"
				value={text}
				onChange={(event) => setText(event.target.value)}
				minLength={1}
				maxLength={500}
				required
				style={{
                    width: "100%",       // Overrides cols for responsive full-width sizing
                    maxWidth: "600px",   // Prevents it from getting too wide on large screens
                    padding: "12px",
                    fontSize: "16px",
                    resize: "vertical",  // Lets users drag only the bottom edge (use "none" to lock size)
                }}
				placeholder="Write your rating here, 1-500 characters allowed."
			/>
			<p aria-live="polite">{text.length}/500 characters</p>
		</div>
	);
}
