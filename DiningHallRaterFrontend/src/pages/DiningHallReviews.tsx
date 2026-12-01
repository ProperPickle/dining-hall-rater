import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as ReactBootstrap from 'react-bootstrap';
import { Rating } from "react-simple-star-rating";
const { Button } = ReactBootstrap;

function DiningHallReviews() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        fetch(`/api/auth/reviews?locationId=${id}&perPage=50`)
            .then(res => {
                if (!res.ok) throw new Error('Failed to load reviews');
                return res.json();
            })
            .then(data => setReviews(data.reviews))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, [id]);

    return (
        <main aria-label="Reviews-Page" className="p-3">
            <Button variant="outline-secondary" onClick={() => navigate('/')}>Back to Dashboard</Button>
            
            <h1 className="mt-3">Reviews</h1>
            {loading ? (
                <p>Loading...</p>
            ) : reviews.length === 0 ? (
                <p>No reviews yet.</p>
            ) : (
                reviews.map(r => (
                    <div key={r.id} className="border rounded p-3 mb-2">
                        <strong>Review from {r.poster_name}</strong>
                        <Rating initialValue={r.rating} readonly />
                        <span className="fw-semibold">{r.rating}/5</span>
                        <p className="mb-0">{r.text_content}</p>
                    </div>
                ))
            )}
        </main>
    );
}

export default DiningHallReviews;