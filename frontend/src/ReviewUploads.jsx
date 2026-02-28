import React, { useEffect, useState } from 'react';
import "./reviewUploads.css";
import "./photoGrid.css";

const ReviewUploads = ({ event }) => {
    const [uploads, setUploads] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!event) return;
        fetch(`${import.meta.env.VITE_API_BASE_URL}/events/${event.id}/pending`)
            .then(res => {
                setLoading(true);
                return res.json();
            })
            .then(data => {
                setUploads(data.pending_photos || []);
            })
            .catch(() => setUploads([]))
            .finally(() => setLoading(false));
    }, [event]);

    // Reject photo handler
    const handleReject = async (photoId) => {
        setLoading(true);
        await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/photos/${photoId}/reject`, { method: 'PUT' });
        setUploads(prev => prev.filter(p => p.photo_id !== photoId));
        setLoading(false);
    };

    // Publish handler (bulk approve)
    const handlePublish = async () => {
        if (!event) return;
        setLoading(true);
        await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/${event.id}/publish`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(true)
        });
        setUploads([]); // After publish, clear pending
        setLoading(false);
    };

    return (
        <div className="review-container">
            <h2>Review Uploads for: {event?.title}</h2>
            {loading && <p>Loading uploads...</p>}
            {!loading && uploads.length === 0 && <p>No uploads for this event yet.</p>}
            {!loading && uploads.length > 0 && (
                <div className="photo-grid">
                    {uploads.map(photo => (
                        <div key={photo.photo_id} className="photo-card">
                            <img
                                src={`${import.meta.env.VITE_API_BASE_URL}/${photo.file_path}`}
                                alt=""
                            />
                            <p>{photo.student_name}</p>
                            <button onClick={() => handleReject(photo.photo_id)}>Reject</button>
                        </div>
                    ))}
                </div>
            )}
            {!loading && uploads.length > 0 && (
                <button onClick={handlePublish}>Publish</button>
            )}
        </div>
    );
};

export default ReviewUploads;
