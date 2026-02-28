import React, { useEffect, useState } from 'react';

const API = "http://127.0.0.1:8000";

const StudentMyPhotos = ({ user }) => {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPhotos = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API}/events/my-photos/${user.user_id}`);
        const data = await res.json();
        setPhotos(Array.isArray(data) ? data : []);
      } catch {
        setError('Server error');
        setPhotos([]);
      } finally {
        setLoading(false);
      }
    };
    if (user.user_id) fetchPhotos();
  }, [user.user_id]);

  if (loading) return <div className="p-8 text-center">Loading your photos...</div>;
  if (error) return <div className="p-8 text-center text-red-400">{error}</div>;
  if (!photos || photos.length === 0) return <div className="p-8 text-center text-gray-400">No photos found for you yet.</div>;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {photos.map(photo => (
        <div key={photo.photo_id} className="glass-morphism rounded-xl overflow-hidden shadow-lg border-white/10 relative group">
          <img
            src={`${API}/${photo.image_url}`}
            alt="my"
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="p-4 flex flex-col gap-1">
            <div className="font-bold text-indigo-500 text-xs truncate">{photo.event_title} ({photo.event_date})</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StudentMyPhotos;
