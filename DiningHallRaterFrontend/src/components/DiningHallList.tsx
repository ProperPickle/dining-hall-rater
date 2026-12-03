import { useState, useEffect } from 'react';
import DiningHallCard from './DiningHallCard.tsx'
import DiningHallPopup from './DiningHallPopup.tsx'
import './DiningHallList.css'

export default function DiningHallList({itemRefs, diningHalls, loading, selectedId, setSelectedId, signedIn}) {
    const [reviewsShown, setReviewsShown] = useState([false, false, false, false, false, false, false, false, false, false, false, false]);
    return (
        <div className="dining-hall-cards">
            {loading &&
            <div style={{color: "white", backgroundColor: "#7d7777", minHeight: "100dvh" }}>
                <h1>Loading...</h1>
            </div>
            }

            {!loading &&
            diningHalls.map((location) => (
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
                {reviewsShown[location.location_id-6] && <DiningHallPopup location={{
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
                <div
                    key={location.location_id}
                    ref={(el) => { itemRefs.current[location.location_id] = el; }}
                    className={`hall-wrapper ${selectedId === location.location_id ? 'selected' : ''}`}
                >
                    <DiningHallCard 
                    onSpecialClick={(id: number) => {let temp=[false, false, false, false, false, false, false, false, false, false, false, false]; temp[id-6] = true; 
                    setReviewsShown(temp)}} location={location} 
                    signedIn={signedIn} />
                </div>
                </>
            ))
            }
        </div>
    );
}