import React, { useEffect, useState } from 'react';

const MyEvents = ({ user, onSelectEvent }) => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true);
            setError('');
            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/staff/${user.user_id}`);
                const data = await res.json();
                if (res.ok) {
                    // Always expect an array from API, do not fallback to data.events
                    setEvents(Array.isArray(data) ? data : []);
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

    // Render logic
    let content;
    if (loading) content = <div className="p-8 text-center">Loading events...</div>;
    else if (error) content = <div className="p-8 text-center text-red-400">{error}</div>;
    else if (!events.length) content = <div className="p-8 text-center text-gray-400">No events created yet.</div>;

    // Add Student logic
    async function addStudent(eventId) {
        const usn = prompt("Enter student USN");
        if (!usn) return;
        try {
            const res = await fetch("http://localhost:8000/events/participants/add", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ event_id: eventId, usn })
            });
            const data = await res.json();
            alert(data.message || data.detail || data.error);
        } catch {
            alert("Server error");
        }
    }

    // Edit Event modal state
    const [editingEvent, setEditingEvent] = useState(null);
    const [editForm, setEditForm] = useState({ name: '', date: '', upload_deadline: '' });
    const [editLoading, setEditLoading] = useState(false);
    const [editMsg, setEditMsg] = useState('');

    function openEditForm(event) {
        setEditingEvent(event);
        setEditForm({ title: event.title, date: event.date, upload_deadline: event.upload_deadline });
        setEditMsg('');
    }

    async function handleEditSubmit(e) {
        e.preventDefault();
        setEditLoading(true);
        setEditMsg('');
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/update/${editingEvent.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(editForm)
        });
        setEditLoading(false);
        setEditMsg('Event updated!');
        if (res.ok) {
            // Refetch events to get updated status from backend
            const eventsRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/staff/${user.user_id}`);
            const eventsData = await eventsRes.json();
            setEvents(Array.isArray(eventsData) ? eventsData : []);
        }
        setTimeout(() => {
            setEditingEvent(null);
        }, 800);
    }

    // Delete Event logic
    async function deleteEvent(eventId) {
        console.log("DELETE CLICKED", eventId);
        if (!window.confirm("Delete this event permanently?")) return;
        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/delete/${eventId}`, {
                method: "DELETE"
            });
            const data = await res.json();
            console.log(data);
            // Refresh events list after deletion
            const eventsRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/events/staff/${user.user_id}`);
            const eventsData = await eventsRes.json();
            setEvents(Array.isArray(eventsData) ? eventsData : []);
        } catch (err) {
            console.error(err);
        }
    }

    return (
        <>
            {content || (
                <div className="space-y-6">
                    {events.map(event => (
                        <div key={event.id} className="glass-morphism flex gap-6 p-6 rounded-2xl items-center shadow border border-white/10">
                            <img src={`http://localhost:8000/${event.cover_image}`} alt="cover" className="w-32 h-24 object-cover rounded-xl bg-white/10" />
                            <div className="flex-1">
                                <h3 className="font-bold text-lg">{event.title}</h3>
                                <div className="text-xs text-gray-400 mb-1">{event.date} | Deadline: {event.upload_deadline}</div>
                                <div className="text-xs font-bold mb-2">Status: <span className={(event.upload_deadline && new Date() < new Date(event.upload_deadline)) ? 'text-green-400' : 'text-red-400'}>{(event.upload_deadline && new Date() < new Date(event.upload_deadline)) ? 'Open' : 'Closed'}</span></div>
                                <button onClick={() => onSelectEvent(event)} className="text-indigo-400 font-bold text-xs hover:underline mr-4">View Uploads</button>
                                <button onClick={() => openEditForm(event)} className="ml-2 px-3 py-1 bg-yellow-500 text-white rounded text-xs">Edit</button>
                                <button type="button" onClick={() => deleteEvent(event.id)} className="ml-2 px-3 py-1 bg-red-500 text-white rounded text-xs">Delete</button>
                                <button onClick={() => addStudent(event.id)} className="ml-2 px-3 py-1 bg-indigo-500 text-white rounded text-xs">Add Student</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {/* Edit Event Modal */}
            {editingEvent && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <form onSubmit={handleEditSubmit} className="bg-[#1e293b] p-8 rounded-2xl shadow-2xl border border-white/10 max-w-md w-full">
                        <h3 className="text-xl font-bold mb-6">Edit Event</h3>
                        <div className="mb-4">
                            <label className="block text-sm font-bold mb-1">Title</label>
                            <input type="text" value={editForm.title} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))} required className="w-full p-3 rounded-xl bg-[#0f172a] border border-white/10" />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-bold mb-1">Event Date</label>
                            <input type="date" value={editForm.date} onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))} required className="w-full p-3 rounded-xl bg-[#0f172a] border border-white/10" />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-bold mb-1">Upload Deadline</label>
                            <input type="datetime-local" value={editForm.upload_deadline} onChange={e => setEditForm(f => ({ ...f, upload_deadline: e.target.value }))} required className="w-full p-3 rounded-xl bg-[#0f172a] border border-white/10" />
                        </div>
                        <button type="submit" disabled={editLoading} className="bg-yellow-500 hover:bg-yellow-400 px-8 py-3 rounded-xl font-bold shadow-lg shadow-yellow-500/20 transition-all active:scale-95 disabled:opacity-50">
                            {editLoading ? 'Updating...' : 'Update Event'}
                        </button>
                        <button type="button" onClick={() => setEditingEvent(null)} className="ml-4 px-8 py-3 rounded-xl font-bold bg-gray-700 text-white">Cancel</button>
                        {editMsg && <div className="mt-2 text-center text-sm font-bold text-yellow-400">{editMsg}</div>}
                    </form>
                </div>
            )}
        </>
    );
};

export default MyEvents;
