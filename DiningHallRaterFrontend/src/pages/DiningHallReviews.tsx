// [GenAI Use] Prompt: "here is my current UI for the reviews page of my dining hall rating app. here are the components for the reviews page, make me a css file to jazz it up" (screenshot of the page and the original JSX attached)
// [GenAI Use] Prompt: "i dont like how it looks. propose a new look that looks similar to the photo provided" (screenshots of the page and a reference reviews widget attached)
// [GenAI Use] LLM Response Start
// avatarColor() and timeAgo() helper functions
// average rating calculation and the summary row (score, stars, review count)
// review card markup: avatar initial, name, relative time, stars, text
// heading using optional chaining with a fallback for the dining hall name
// [...]
// [GenAI Use] LLM Response End
// [GenAI Use] Reflection: After looking over the generated code, I think it works well off the base I had initially provided to Claude. With the limited time left and my limited knowledge of the backend dates for the reviews, it is exactly how I pictured the reviews to look. 

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as ReactBootstrap from 'react-bootstrap';
import { Rating } from "react-simple-star-rating";
const { Button } = ReactBootstrap;
import '/src/pages/DiningHallReviews.css';

const AVATAR_COLORS = ['#5aa02c', '#8e24aa', '#0d7fb8', '#e07a1f', '#c2185b', '#00897b'];

const avatarColor = (name: string) =>
    AVATAR_COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_COLORS.length];

const timeAgo = (iso: string) => {
    const days = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} week${days >= 14 ? 's' : ''} ago`;
    if (days < 365) return `${Math.floor(days / 30)} month${days >= 60 ? 's' : ''} ago`;
    return `${Math.floor(days / 365)} year${days >= 730 ? 's' : ''} ago`;
};

function DiningHallReviews() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterValue, setFilterValue] = useState(0);
    const average = reviews.length
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    useEffect(() => {
        setLoading(true);
        if (filterValue == 0) {
            console.log("arf");
            fetch(`/api/auth/reviews?locationId=${id}&perPage=50`)
            .then(res => {
                if (!res.ok) throw new Error('Failed to load reviews');
                return res.json();
            })
            .then(data => setReviews(data.reviews))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
        }
        else {
            console.log({filterValue});
            fetch(`/api/auth/reviews?locationId=${id}&rating=${filterValue}&perPage=50`)
            .then(res => {
                if (!res.ok) throw new Error('Failed to load reviews');
                return res.json();
            })
            .then(data => setReviews(data.reviews))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
        }
        
    }, [id, filterValue]);

    const handleChange = (e) => {
        setFilterValue(e.target.value);
    }


    return (
        <main aria-label="Reviews-Page" className="p-3">
            <Button variant="outline-secondary" onClick={() => navigate('/')}>Back to Dashboard</Button>

            <h1>
                {reviews[0]?.location_name
                    ? `What students say about ${reviews[0].location_name}`
                    : 'What students are saying'}
            </h1>

            {!loading && reviews.length > 0 && (
                <div className="reviews-summary">
                    <span className="reviews-summary-score">{average.toFixed(1)}</span>
                    <Rating
                        initialValue={average}
                        allowFraction
                        readonly
                        size={20}
                        fillColor="#1393d4"
                        emptyColor="#c9d1d9"
                    />
                    <span className="reviews-summary-count">
                        {reviews.length} review{reviews.length === 1 ? '' : 's'}
                    </span>
                    <label>
                        Filter ratings by score: 
                        <select value={filterValue} onChange={handleChange}>
                            <option value={0}>No filter</option>
                            <option value={5}>5</option>
                            <option value={4}>4</option>
                            <option value={3}>3</option>
                            <option value={2}>2</option>
                            <option value={1}>1</option>

                        </select>
                    </label>
                </div>
            )}

            {loading ? (
                <p>Loading...</p>
            ) : reviews.length === 0 ? (
                <p>No reviews yet.</p>
            ) : (
                reviews.map(r => (
                    <article key={r.id} className="review-card">
                        <div className="review-header">
                            <div
                                className="review-avatar"
                                style={{ background: avatarColor(r.poster_name) }}
                                aria-hidden="true"
                            >
                                {r.poster_name.charAt(0)}
                            </div>
                            <div className="review-meta">
                                <strong className="review-author">{r.poster_name}</strong>
                                <span className="review-time">{timeAgo(r.created_at)}</span>
                            </div>
                        </div>

                        <div className="review-stars">
                            <Rating
                                initialValue={r.rating}
                                readonly
                                size={22}
                                fillColor="#1393d4"
                                emptyColor="#c9d1d9"
                            />
                            <span className="rating-score">{r.rating}/5</span>
                        </div>

                        <p className="review-text">{r.text_content}</p>
                    </article>
                ))
            )}
        </main>
    );
}

function filterReviews() {
 

}

export default DiningHallReviews;