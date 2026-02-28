import React, { useEffect, useState } from 'react';
import StudentPhotoUpload from './StudentPhotoUpload';

const StudentEventList = ({ user }) => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedEvent, setSelectedEvent] = useState(null);

    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true);
            setError('');
            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/student/${user.user_id}`);
                const data = await res.json();
                if (res.ok) {
                    // Use assigned_events from API response
                    setEvents(Array.isArray(data.assigned_events) ? data.assigned_events : []);
                } else {
                    setError(data.detail || 'Failed to fetch events');
                }
            } catch {
                setError('Server error');
            } finally {
                setLoading(false);
            }
        };
        if (user.user_id) fetchEvents();
    }, [user.user_id]);

    if (loading) return <div className="p-8 text-center">Loading events...</div>;
    if (error) return <div className="p-8 text-center text-red-400">{error}</div>;
    if (!events || events.length === 0) return <div className="p-8 text-center text-gray-400">No events available for you.</div>;

    return (
        <div className="space-y-6">
            {selectedEvent ? (
                <div className="glass-morphism p-8 rounded-2xl">
                    <button onClick={() => setSelectedEvent(null)} className="text-xs text-indigo-400 font-bold mb-4 hover:underline">&larr; Back to Events</button>
                    <h3 className="font-bold text-xl mb-2">{selectedEvent.title}</h3>
                    <div className="text-xs text-gray-400 mb-2">{selectedEvent.date || selectedEvent.event_date} {selectedEvent.upload_deadline && (`| Deadline: ${selectedEvent.upload_deadline}`)}</div>
                    {selectedEvent.cover_image && (
                        <img src={`${import.meta.env.VITE_API_BASE_URL}/${selectedEvent.cover_image}`} alt="cover" className="w-48 h-32 object-cover rounded-xl mb-4 bg-white/10" />
                    )}
                    <StudentPhotoUpload eventId={selectedEvent.id} studentId={user.user_id} />
                </div>
            ) : (
                events.map(event => (
                    <div key={event.id} className="glass-morphism flex gap-6 p-6 rounded-2xl items-center shadow border border-white/10">
                        {event.cover_image && (
                            <img src={`${import.meta.env.VITE_API_BASE_URL}/${event.cover_image}`} alt="cover" className="w-32 h-24 object-cover rounded-xl bg-white/10" />
                        )}
                        <div className="flex-1">
                            <h3 className="font-bold text-lg">{event.title}</h3>
                            <div className="text-xs text-gray-400 mb-1">{event.date || event.event_date} {event.upload_deadline && (`| Deadline: ${event.upload_deadline}`)}</div>
                            <button onClick={() => setSelectedEvent(event)} className="text-indigo-400 font-bold text-xs hover:underline">Upload Photo</button>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default StudentEventList;
