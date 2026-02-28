
import React, { useState } from 'react';
import { motion } from 'framer-motion';



const EventCreateForm = ({ user, onEventCreated }) => {
    const [eventForm, setEventForm] = useState({
        title: "",
        description: "",
        date: "",
        upload_deadline: "",
        image: null
    });
    const [eventLoading, setEventLoading] = useState(false);
    const [eventMsg, setEventMsg] = useState('');

    const handleEventInput = (e) => {
        const { name, value, files } = e.target;
        setEventForm((prev) => ({
            ...prev,
            [name]: files ? files[0] : value
        }));
    };

    const handleEventSubmit = async (e) => {
        e.preventDefault();
        setEventLoading(true);
        setEventMsg('');
        const formData = new FormData();
        formData.append('title', eventForm.title);
        formData.append('description', eventForm.description);
        formData.append('date', eventForm.date);
        formData.append('upload_deadline', eventForm.upload_deadline); // Ensure deadline is sent
        formData.append('image', eventForm.image);
        const staffId = user?.user_id || localStorage.getItem('user_id');
        try {
            const res = await fetch(`http://localhost:8000/events/create?staff_id=${staffId}`, {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (res.ok) {
                setEventMsg('Event created successfully!');
                setEventForm({ title: "", description: "", date: "", upload_deadline: "", image: null });
                if (onEventCreated) onEventCreated();
            } else {
                setEventMsg(data.detail || 'Failed to create event');
            }
        } catch {
            setEventMsg('Server error');
        } finally {
            setEventLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-morphism p-8 rounded-3xl border-white/10 shadow-2xl mb-12 max-w-2xl mx-auto"
        >
            <h3 className="text-2xl font-bold mb-6">Create New Event</h3>
            <form onSubmit={handleEventSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-bold mb-1">Title</label>
                    <input type="text" name="title" value={eventForm.title || ""} onChange={handleEventInput} required className="w-full p-3 rounded-xl bg-[#1e293b] border border-white/10" />
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1">Description</label>
                    <textarea
                        name="description"
                        value={eventForm.description || ""}
                        onChange={handleEventInput}
                        required
                        className="w-full p-3 rounded-xl bg-[#1e293b] border border-white/10"
                    ></textarea>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold mb-1">Event Date</label>
                        <input type="date" name="date" value={eventForm.date || ""} onChange={handleEventInput} required className="w-full p-3 rounded-xl bg-[#1e293b] border border-white/10" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1">Upload Deadline</label>
                        <input type="datetime-local" name="upload_deadline" value={eventForm.upload_deadline || ""} onChange={handleEventInput} required className="w-full p-3 rounded-xl bg-[#1e293b] border border-white/10" />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1">Event Image</label>
                    <input
                        type="file"
                        name="image"
                        accept="image/*"
                        onChange={e => setEventForm(f => ({ ...f, image: e.target.files[0] }))}
                        required
                        className="w-full"
                    />
                </div>
                <button type="submit" disabled={eventLoading} className="bg-indigo-600 hover:bg-indigo-500 px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95 disabled:opacity-50">
                    {eventLoading ? 'Creating...' : 'Create Event'}
                </button>
                {eventMsg && <div className="mt-2 text-center text-sm font-bold text-indigo-400">{eventMsg}</div>}
            </form>
        </motion.div>
    );
};

export default EventCreateForm;
