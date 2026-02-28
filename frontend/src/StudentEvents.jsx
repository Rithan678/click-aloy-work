import React, { useEffect, useState } from 'react';

const StudentEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/events/public`)
      .then(res => {
        setLoading(true);
        return res.json();
      })
      .then(data => {
        setEvents(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to fetch events');
        setLoading(false);
      });
  }, []);

  const joinEvent = async (eventId) => {
    const studentId = user.user_id;
    if (!studentId) return alert('Login required');
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/join/${eventId}/${studentId}`, {
      method: 'POST'
    });
    const data = await res.json();
    alert(data.message || data.detail || 'Joined event');
  };

  if (loading) return <div className="p-8 text-center">Loading events...</div>;
  if (error) return <div className="p-8 text-center text-red-400">{error}</div>;
  if (!events.length) return <div className="p-8 text-center text-gray-400">No events available.</div>;

  // Helper to determine status
  function getEventStatus(event) {
    if (!event.upload_deadline) return 'Closed';
    const now = new Date();
    const deadline = new Date(event.upload_deadline);
    return now < deadline ? 'Open' : 'Closed';
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {events.map(event => (
        <div key={event.id} className="glass-morphism p-6 rounded-2xl shadow border border-white/10 flex flex-col items-center">
          <img src={`${import.meta.env.VITE_API_BASE_URL}/${event.cover_image}`} alt="cover" className="w-48 h-32 object-cover rounded-xl mb-4 bg-white/10" />
          <h3 className="font-bold text-lg mb-2">{event.title}</h3>
          <div className="text-xs text-gray-400 mb-1">{event.date} | Deadline: {event.upload_deadline}</div>
          <div className="text-xs font-bold mb-2">Status: <span className={getEventStatus(event)==='Open' ? 'text-green-400' : 'text-red-400'}>{getEventStatus(event)}</span></div>
          <button onClick={() => joinEvent(event.id)} className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow hover:bg-indigo-500 transition-all">Join Event</button>
        </div>
      ))}
    </div>
  );
};

export default StudentEvents;
