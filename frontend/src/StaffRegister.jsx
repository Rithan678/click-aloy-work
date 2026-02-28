import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Key, ArrowRight, ShieldCheck, Briefcase } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const StaffRegister = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        secret_code: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('http://localhost:8000/register/staff', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    secret_code: formData.secret_code
                })
            });
            const result = await res.json();
            if (res.ok) {
                navigate('/');
            } else {
                setError(result.detail || 'Registration failed');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center p-6 bg-[#0f172a] overflow-hidden">
            {/* Background Blobs */}
            <div className="absolute top-0 -left-10 w-80 h-80 bg-indigo-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-20 [animation:blob_7s_infinite]"></div>
            <div className="absolute top-0 -right-10 w-80 h-80 bg-purple-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-20 [animation:blob_7s_infinite_2s]"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-[480px] glass-morphism p-10 rounded-[2.5rem] relative z-20 border border-white/10 shadow-2xl"
            >
                <div className="flex flex-col items-center mb-10 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-indigo-500/20">
                        <Briefcase size={32} className="text-white" />
                    </div>
                    <h1 className="text-4xl font-black tracking-tighter text-gradient mb-2">
                        Staff Recruitment
                    </h1>
                    <p className="text-gray-400 font-medium max-w-sm">Use your institutional code to create a staff account.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-3">
                        <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">Full Name</label>
                        <div className="relative group">
                            <User className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors z-10" size={20} />
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Enter your full name"
                                className="w-full bg-[#0f172a]/60 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all placeholder:text-gray-600"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">Email Address</label>
                        <div className="relative group">
                            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors z-10" size={20} />
                            <input
                                type="email"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                placeholder="you@college.edu"
                                className="w-full bg-[#0f172a]/60 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all placeholder:text-gray-600"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors z-10" size={20} />
                            <input
                                type="password"
                                required
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                placeholder="••••••••"
                                className="w-full bg-[#0f172a]/60 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all placeholder:text-gray-600"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">Confirm Password</label>
                        <div className="relative group">
                            <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors z-10" size={20} />
                            <input
                                type="password"
                                required
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                placeholder="••••••••"
                                className="w-full bg-[#0f172a]/60 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all placeholder:text-gray-600"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">Secret Code</label>
                        <div className="relative group">
                            <Key className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-amber-400 transition-colors z-10" size={20} />
                            <input
                                type="text"
                                required
                                value={formData.secret_code}
                                onChange={(e) => setFormData({ ...formData, secret_code: e.target.value })}
                                placeholder="Institutional Access Code"
                                className="w-full bg-amber-500/5 border border-amber-500/20 rounded-2xl py-4 pl-14 pr-6 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all placeholder:text-amber-500/20"
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="text-red-400 text-sm font-bold ml-1">{error}</div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold py-5 rounded-2xl shadow-xl shadow-amber-600/30 transition-all active:scale-[0.98] flex items-center justify-center gap-3 mt-4"
                    >
                        {loading ? 'Verifying...' : (
                            <>
                                <span>Register Staff</span>
                                <ShieldCheck size={20} />
                            </>
                        )}
                    </button>
                </form>

                <p className="text-center mt-8 text-sm text-gray-400">
                    Already have an account? <Link to="/" className="text-amber-400 font-bold hover:text-amber-300">Login</Link>
                </p>
                <div className="text-center mt-4 pt-4 border-t border-white/5">
                    <p className="text-xs text-gray-500">
                        Are you a student? <Link to="/register-student" className="text-indigo-400/80 font-bold hover:text-indigo-300">Register Student</Link>
                    </p>
                </div>
            </motion.div>

            <style>{`
                @keyframes blob {
                    0% { transform: translate(0px, 0px) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.9); }
                    100% { transform: translate(0px, 0px) scale(1); }
                }
            `}</style>
        </div>
    );
};

export default StaffRegister;
