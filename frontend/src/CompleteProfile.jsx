import React, { useState } from 'react';
import { Camera, Upload, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const CompleteProfile = () => {
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!image) {
            setError('Please upload your photo');
            return;
        }

        setLoading(true);
        setError('');

        const data = new FormData();
        data.append('user_id', user.user_id);
        data.append('photo', image);

        try {
            const res = await fetch('http://localhost:8000/profile/complete', {
                method: 'POST',
                body: data
            });

            if (res.ok) {
                const result = await res.json();
                // Update local storage
                const updatedUser = { ...user, profile_completed: true, profile_image: result.profile_image };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                navigate('/student');
            } else {
                const errData = await res.json();
                setError(errData.detail || 'Upload failed');
            }
        } catch (err) {
            setError('Server unreachable');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0f172a] text-white flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Blobs */}
            <div className="absolute top-0 -left-4 w-72 h-72 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
            <div className="absolute -bottom-8 -right-8 w-72 h-72 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md w-full glass-morphism p-10 rounded-[2.5rem] border-white/5 shadow-2xl relative z-10"
            >
                <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/20">
                        <Camera size={32} className="text-white" />
                    </div>
                    <h2 className="text-3xl font-black tracking-tight mb-2">Final Step</h2>
                    <p className="text-gray-400 font-medium">Upload your photo to access your dashboard</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="flex flex-col items-center">
                        <div className="relative group">
                            <div className={`w-48 h-48 rounded-[2.5rem] overflow-hidden border-2 border-dashed transition-all duration-300 flex items-center justify-center ${preview ? 'border-indigo-500 shadow-2xl shadow-indigo-500/20' : 'border-white/10 hover:border-white/20 bg-white/5'}`}>
                                {preview ? (
                                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <Upload size={40} className="text-gray-500 group-hover:text-gray-400 transition-colors" />
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                            </div>
                            {preview && (
                                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center shadow-lg animate-in zoom-in">
                                    <CheckCircle size={20} className="text-white" />
                                </div>
                            )}
                        </div>
                        <p className="mt-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Click to upload photo</p>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm font-medium text-center">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 shadow-xl ${loading ? 'bg-gray-800 text-gray-500' : 'bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white shadow-indigo-600/30 active:scale-[0.98]'}`}
                    >
                        {loading ? 'Uploading...' : 'Complete Setup'}
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default CompleteProfile;
