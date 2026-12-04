import { useState } from "react";
import { Button } from 'react-bootstrap';
import { Rating } from 'react-simple-star-rating';

export default function RatingWindow() {
	const [rating, setRating] = useState(0);
	const [text, setText] = useState("");

    const handleRating = (rate: number) => {
        setRating(rate);
    };

	return (
		<div
			className="rating-window"
		>
			<h2 id="rating-window-title">Rate your dining experience</h2>

			<div className="d-flex flex-column align-items-center gap-3">
                <Rating onClick={handleRating} initialValue={rating} />
                <Button variant="primary" size="lg" className="w-100 fw-semibold">
                    Add Review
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
				rows={5}
				placeholder="Write your rating here, 1-500 characters allowed."
			/>
			<p aria-live="polite">{text.length}/500 characters</p>
		</div>
	);
}
