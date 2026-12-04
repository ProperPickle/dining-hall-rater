/* [GenAI Use] Prompt: "If I wanted to send reviews/ratings to the backend, how would I do that?*/
/* [GenAI Use] Prompt: "How to have the add review button open the Rating Window component in this card. */
/* [GenAI Use] Prompt: "Review POST request not correctly posting text_content. Text content is correct in the payload, but in the response, the text_content is null" */
/* [GenAI Use] Prompt: " Error: Type 'Location' is missing the following properties from type (...) (I was unwrapping a struct and then trying to reference that struct, which defaulted to a global 'Location' variable) "*/
/* [GenAI Use] Prompt: " How to have the Submit Review button close the Window "
/* [GenAI Use] Prompt: "From Dashboard, please pass down the user parameter to DiningHallcard.tsx and DiningHallPopup.tsx, no need to pass down setUser, just user."
/* [GenAI Use] LLM Response Start
    * Component/Tag style arguments generated primarily with GenAI, for stylistic purposes, except for the textarea which I did myself because it looked bad. *
   Use POST /api/auth/reviews with JSON fields rating, textContent, and locationId.
   The backend expects a signed-in user; include cookies with credentials: "include" so its auth middleware can read the session cookie.
   See the review route and the auth middleware.
   [...]
   [GenAI Use] LLM Response End 
   [GenAI Use] Reflection: Copilot was very helpful in giving a refresher on the concepts of POST and sending requests, and how to correctly block it. Some fairly esoteric errors were also made significantly easier to troubleshoot with the help of GenAI to parse the error messages and go through the code. Simple, repetitive tasks, like passing down an argument through multiple components, is also handilly delegated to GenAI. I think, as a whole, GenAI was mostly useful for explaining concepts and how to implement layouts, troubleshooting, and for doing boilerplate/scut work (CSS files, etc.) Definitely made my time more efficient.
   */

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
