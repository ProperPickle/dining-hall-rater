import { useState, useEffect } from 'react';
import DiningHallCard from './DiningHallCard.tsx'
import './DiningHallList.css'

export default function DiningHallList({itemRefs, diningHalls, loading, selectedId, setSelectedId, user}) {

    return (
        <div className="dining-hall-cards">
            {loading &&
            <div style={{color: "white", backgroundColor: "#7d7777", minHeight: "100dvh" }}>
                <h1>Loading...</h1>
            </div>
            }

            {!loading &&
            diningHalls.map((location) => (
                <div
                    key={location.location_id}
                    ref={(el) => { itemRefs.current[location.location_id] = el; }}
                    className={`hall-wrapper ${selectedId === location.location_id ? 'selected' : ''}`}
                >
                    <DiningHallCard location={location} user={user} />
                </div>
            ))
            }
        </div>
    );
}