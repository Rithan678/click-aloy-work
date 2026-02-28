import React, { useState } from 'react';

import { CheckSquare, Image as ImageIcon, MessageSquare, LogOut, Users, Camera } from 'lucide-react';
import { motion } from 'framer-motion';
import EventCreateForm from './EventCreateForm';
import MyEvents from './MyEvents';
import ReviewUploads from './ReviewUploads';

const StaffDashboard = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [section, setSection] = useState('profile'); // profile | create | events | review
    const [selectedEvent, setSelectedEvent] = useState(null); // for review uploads

    const logout = () => {
        localStorage.clear();
        window.location.href = '/';
    };


    return (
        <div className="relative min-h-screen bg-[#0f172a] flex text-white overflow-hidden">
            {/* Sidebar */}
            <aside className="w-80 min-w-[260px] max-w-xs bg-[#1e293b] border-r border-white/10 flex flex-col py-8 px-6 gap-8 fixed h-full z-30 shadow-2xl">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
                        <CheckSquare size={20} className="text-white text-glow" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-tight">Staff Portal</h1>
                        <p className="text-[10px] text-purple-400 uppercase font-bold tracking-widest">Faculty</p>
                    </div>
                </div>
                <nav className="flex flex-col gap-2 mb-8">
                    <button onClick={() => { setSection('profile'); setSelectedEvent(null); }} className={`text-left px-4 py-2 rounded-lg font-bold ${section==='profile' ? 'bg-indigo-600 text-white' : 'text-indigo-300 hover:bg-white/5'}`}>Profile</button>
                    <button onClick={() => { setSection('create'); setSelectedEvent(null); }} className={`text-left px-4 py-2 rounded-lg font-bold ${section==='create' ? 'bg-indigo-600 text-white' : 'text-indigo-300 hover:bg-white/5'}`}>Create Event</button>
                    <button onClick={() => { setSection('events'); setSelectedEvent(null); }} className={`text-left px-4 py-2 rounded-lg font-bold ${section==='events' ? 'bg-indigo-600 text-white' : 'text-indigo-300 hover:bg-white/5'}`}>My Events</button>
                    <button onClick={() => { setSection('review'); }} className={`text-left px-4 py-2 rounded-lg font-bold ${section==='review' ? 'bg-indigo-600 text-white' : 'text-indigo-300 hover:bg-white/5'}`}>Review Uploads</button>
                </nav>
                <button
                    onClick={logout}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all active:scale-95 py-3 font-bold mt-auto"
                >
                    <LogOut size={18} /> Logout
                </button>
            </aside>
            {/* Background Blobs */}
                {/* Background Blobs */}
                <div className="fixed top-0 -left-4 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
                <div className="fixed top-0 -right-4 w-96 h-96 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>

                {/* Top Nav (optional, can be removed if sidebar is enough) */}
                <nav className="glass-morphism-heavy border-b border-white/5 px-12 py-5 flex justify-between items-center fixed w-full z-10" style={{ left: '320px' }}>
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
                        <CheckSquare size={20} className="text-white text-glow" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">Staff Portal</h1>
                        <p className="text-[10px] text-purple-400 uppercase font-bold tracking-widest">Faculty Management</p>
                    </div>
                </div>
                <div className="flex items-center gap-8">
                    <div className="text-right flex flex-col hidden sm:flex">
                        <span className="text-sm font-bold">{user.name || 'Staff Member'}</span>
                        <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest text-glow">Class Guide</span>
                    </div>
                    <button
                        onClick={logout}
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all active:scale-95"
                    >
                        <LogOut size={20} />
                    </button>
                </div>
            </nav>

            <main className="ml-80 p-8 flex-1 relative z-10 overflow-y-auto">
                <div className="max-w-4xl mx-auto">
                    {section === 'profile' && (
                        <div className="glass-morphism p-8 rounded-2xl border-white/10 shadow-2xl mb-8">
                            <h2 className="text-2xl font-bold mb-4">Profile</h2>
                            <div className="flex items-center gap-6 mb-4">
                                <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-dashed border-white/10 bg-white/5 flex items-center justify-center relative">
                                    {user.profile_image ? (
                                        <img src={`http://localhost:8000/${user.profile_image}`} className="w-full h-full object-cover" />
                                    ) : (
                                        <Camera size={32} className="text-gray-600" />
                                    )}
                                </div>
                                <div>
                                    <div className="font-bold text-lg">{user.name || 'Staff Member'}</div>
                                    <div className="text-gray-400 text-sm">{user.email || 'staff@email.com'}</div>
                                    <label className="bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-xl font-bold transition-all cursor-pointer text-xs mt-3 inline-block">
                                        Change Photo
                                        <input
                                            type="file"
                                            className="hidden"
                                            onChange={async (e) => {
                                                const file = e.target.files[0];
                                                if (!file) return;
                                                const formData = new FormData();
                                                formData.append('user_id', user.user_id);
                                                formData.append('photo', file);
                                                try {
                                                    const res = await fetch('http://localhost:8000/profile/upload', {
                                                        method: 'POST',
                                                        body: formData
                                                    });
                                                    const data = await res.json();
                                                    if (res.ok) {
                                                        const updatedUser = { ...user, profile_image: data.profile_image };
                                                        localStorage.setItem('user', JSON.stringify(updatedUser));
                                                        alert('Profile photo updated!');
                                                        window.location.reload();
                                                    }
                                                } catch {
                                                    alert('Upload failed');
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>
                    )}
                    {section === 'create' && (
                        <EventCreateForm user={user} />
                    )}
                    {section === 'events' && (
                        <MyEvents user={user} onSelectEvent={event => { setSelectedEvent(event); setSection('review'); }} />
                    )}
                    {section === 'review' && selectedEvent && (
                        <ReviewUploads event={selectedEvent} />
                    )}
                    {section === 'review' && !selectedEvent && (
                        <div className="p-8 text-center text-gray-400">Select an event to review uploads.</div>
                    )}
                </div>
            </main>
        </div>
    );
};

const ActionTab = ({ icon, label, count, color }) => (
    <motion.div
        whileHover={{ y: -5 }}
        className="glass-morphism p-8 rounded-3xl border border-white/5 cursor-pointer hover:bg-white/5 transition-all group relative overflow-hidden"
    >
        <div className={`absolute -right-4 -top-4 w-20 h-20 bg-${color}-500/10 blur-2xl rounded-full group-hover:scale-150 transition-transform duration-700`}></div>
        <div className="flex justify-between items-start mb-6">
            <div className={`w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center group-hover:bg-${color}-500/10 transition-colors`}>
                {icon}
            </div>
            <span className="bg-indigo-500/10 text-white text-xs font-bold px-3 py-1 rounded-full border border-indigo-500/20">{count}</span>
        </div>
        <p className="font-bold text-lg tracking-tight text-white group-hover:text-indigo-400 transition-colors">{label}</p>
    </motion.div>
);

export default StaffDashboard;
