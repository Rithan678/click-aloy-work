import React from 'react';
import { motion } from 'framer-motion';
import { Camera, Grid, Bell, User, LogOut } from 'lucide-react';
import StudentPhotoUpload from './StudentPhotoUpload';
import StudentFeed from './StudentFeed';
import StudentMyPhotos from './StudentMyPhotos';

const StudentDashboard = () => {
    const logout = () => {
        localStorage.clear();
        window.location.href = '/';
    };


    // Sidebar navigation state
    const [section, setSection] = React.useState('feed'); // 'feed' | 'events' | 'myphotos' | 'profile'
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    return (
        <div className="relative min-h-screen bg-[#0f172a] flex text-white overflow-hidden">
            {/* Sidebar */}
            <aside className="w-72 min-w-[220px] max-w-xs bg-[#1e293b] border-r border-white/10 flex flex-col py-8 px-6 gap-8 fixed h-full z-30 shadow-2xl">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <Camera size={20} className="text-white text-glow" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-tight">Student Portal</h1>
                        <p className="text-[10px] text-indigo-400 uppercase font-bold tracking-widest">Student</p>
                    </div>
                </div>
                <nav className="flex flex-col gap-2 mb-8">
                    <button onClick={() => setSection('feed')} className={`text-left px-4 py-2 rounded-lg font-bold ${section==='feed' ? 'bg-indigo-600 text-white' : 'text-indigo-300 hover:bg-white/5'}`}>Home Feed</button>
                    <button onClick={() => setSection('events')} className={`text-left px-4 py-2 rounded-lg font-bold ${section==='events' ? 'bg-indigo-600 text-white' : 'text-indigo-300 hover:bg-white/5'}`}>My Events</button>
                    <button onClick={() => setSection('myphotos')} className={`text-left px-4 py-2 rounded-lg font-bold ${section==='myphotos' ? 'bg-indigo-600 text-white' : 'text-indigo-300 hover:bg-white/5'}`}>My Photos</button>
                    <button onClick={() => setSection('profile')} className={`text-left px-4 py-2 rounded-lg font-bold ${section==='profile' ? 'bg-indigo-600 text-white' : 'text-indigo-300 hover:bg-white/5'}`}>Profile</button>
                </nav>
                <button
                    onClick={logout}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all active:scale-95 py-3 font-bold mt-auto"
                >
                    <LogOut size={18} /> Logout
                </button>
            </aside>

            {/* Background Blobs */}
            <div className="fixed top-0 -left-4 w-80 h-80 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
            <div className="fixed top-0 -right-4 w-80 h-80 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>

            <main className="ml-72 p-8 flex-1 relative z-10 overflow-y-auto">
                {section === 'feed' && (
                    <div className="mb-8">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-morphism p-10 rounded-[2.5rem] relative overflow-hidden group shadow-2xl border-white/5 mb-8"
                        >
                            <div className="relative z-10">
                                <span className="text-indigo-400 text-xs font-bold uppercase tracking-[0.2em] mb-3 block">College Feed</span>
                                <h2 className="text-4xl font-black tracking-tighter mb-4 leading-tight">See all events happening in college!</h2>
                                <p className="text-gray-400 font-medium mb-8 max-w-xs">Browse all published events and see what's happening across campus.</p>
                            </div>
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 blur-3xl rounded-full translate-x-1/4 -translate-y-1/4 group-hover:scale-125 transition-transform duration-1000"></div>
                            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-blue-600/10 blur-2xl rounded-full"></div>
                        </motion.div>
                        <StudentFeed />
                    </div>
                )}
                {section === 'events' && (
                    <>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-morphism p-10 rounded-[2.5rem] relative overflow-hidden group shadow-2xl border-white/5 mb-8"
                        >
                            <div className="relative z-10">
                                <span className="text-indigo-400 text-xs font-bold uppercase tracking-[0.2em] mb-3 block">AI Presence</span>
                                <h2 className="text-4xl font-black tracking-tighter mb-4 leading-tight">Find yourself in <br />every moment.</h2>
                                <p className="text-gray-400 font-medium mb-8 max-w-xs">Our AI face recognition scans event photos to find matches for you instantly.</p>
                                <button className="bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 px-8 py-4 rounded-2xl font-bold shadow-xl shadow-indigo-600/30 transition-all flex items-center gap-3 active:scale-95">
                                    <Camera size={20} className="text-glow" />
                                    <span>Run Recognition</span>
                                </button>
                            </div>
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 blur-3xl rounded-full translate-x-1/4 -translate-y-1/4 group-hover:scale-125 transition-transform duration-1000"></div>
                            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-blue-600/10 blur-2xl rounded-full"></div>
                        </motion.div>
                        <div className="space-y-6">
                            <h3 className="text-2xl font-bold tracking-tight flex items-center gap-3">
                                <Grid size={22} className="text-indigo-400" />
                                My Events
                            </h3>
                            {/* Show event list and upload per event */}
                            <StudentEventList user={user} />
                        </div>
                    </>
                )}
                {section === 'myphotos' && (
                    <div className="mb-8">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-morphism p-10 rounded-[2.5rem] relative overflow-hidden group shadow-2xl border-white/5 mb-8"
                        >
                            <div className="relative z-10">
                                <span className="text-indigo-400 text-xs font-bold uppercase tracking-[0.2em] mb-3 block">AI Gallery</span>
                                <h2 className="text-4xl font-black tracking-tighter mb-4 leading-tight">My Photos</h2>
                                <p className="text-gray-400 font-medium mb-8 max-w-xs">See all event photos where you were recognized by our AI face recognition system.</p>
                            </div>
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 blur-3xl rounded-full translate-x-1/4 -translate-y-1/4 group-hover:scale-125 transition-transform duration-1000"></div>
                            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-blue-600/10 blur-2xl rounded-full"></div>
                        </motion.div>
                        <StudentMyPhotos user={user} />
                    </div>
                )}
                {section === 'profile' && (
                    <div className="glass-morphism p-8 rounded-2xl border-white/10 shadow-2xl mb-8">
                        <h2 className="text-2xl font-bold mb-4">Profile</h2>
                        <div className="flex items-center gap-6 mb-4">
                            <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-dashed border-white/10 bg-white/5 flex items-center justify-center relative">
                                {user.profile_image ? (
                                    <img src={`${import.meta.env.VITE_API_BASE_URL}/${user.profile_image}`} className="w-full h-full object-cover" />
                                ) : (
                                    <Camera size={32} className="text-gray-600" />
                                )}
                            </div>
                            <div>
                                <div className="font-bold text-lg">{user.name || 'Student'}</div>
                                <div className="text-gray-400 text-sm">{user.email || 'student@email.com'}</div>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* Bottom Nav */}
            <nav className="fixed bottom-0 w-full glass-morphism-heavy border-t border-white/5 px-10 py-5 flex justify-between items-center z-30 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] lg:hidden">
                <NavItem icon={<Grid size={24} />} active />
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-indigo-500 rounded-full flex items-center justify-center -translate-y-8 border-4 border-[#0f172a] shadow-xl shadow-indigo-600/40 active:scale-95 transition-all">
                    <Camera size={26} className="text-white text-glow" />
                </div>
                <NavItem icon={<User size={24} />} />
            </nav>
        </div>
    );
};
import StudentEventList from './StudentEventList';

const EventItem = ({ title, date, image }) => (
    <motion.div
        whileHover={{ y: -5 }}
        className="glass-morphism aspect-[4/5] rounded-[2rem] p-6 flex flex-col justify-end border-white/5 relative overflow-hidden cursor-pointer group"
    >
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-black/20 to-transparent z-10"></div>
        <img src={image} className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110" alt={title} />
        <div className="relative z-20">
            <p className="font-black text-lg tracking-tight leading-tight">{title}</p>
            <p className="text-[10px] uppercase font-black tracking-widest text-indigo-400 mt-2">{date}</p>
        </div>
    </motion.div>
);

const NavItem = ({ icon, active = false }) => (
    <div className={`transition-all duration-300 ${active ? 'text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.8)]' : 'text-gray-500 hover:text-gray-300'}`}>
        {icon}
    </div>
);

export default StudentDashboard;
