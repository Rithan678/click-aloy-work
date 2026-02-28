import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const EventGallery = () => {
  const { id } = useParams();
  const [tab, setTab] = useState('all'); // 'all' | 'mine'
  const [photos, setPhotos] = useState([]);
  const [myPhotos, setMyPhotos] = useState([]);
  const [loadingAll, setLoadingAll] = useState(false);
  const [loadingMine, setLoadingMine] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Separate effects for each tab to avoid synchronous setState
  useEffect(() => {
    if (tab !== 'all') return;
    let cancelled = false;
    fetch(`${import.meta.env.VITE_API_BASE_URL}/events/${id}/gallery`)
      .then(res => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      })
      .then(data => {
        if (!cancelled) {
          setPhotos(Array.isArray(data.gallery) ? data.gallery : []);
          setError('');
          setLoadingAll(false);
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err.message || 'Failed to load gallery');
          setLoadingAll(false);
        }
      });
    return () => { cancelled = true; };
  }, [tab, id]);

  useEffect(() => {
    if (tab !== 'mine' || !user || !user.user_id) return;
    let cancelled = false;
    fetch(`${import.meta.env.VITE_API_BASE_URL}/events/${id}/my-photos/${user.user_id}`)
      .then(res => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      })
      .then(data => {
        if (!cancelled) {
          setMyPhotos(Array.isArray(data) ? data : []);
          setError('');
          setLoadingMine(false);
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err.message || 'Failed to load gallery');
          setLoadingMine(false);
        }
      });
    return () => { cancelled = true; };
  }, [tab, id, user]);

  // Show loading only for the active tab
  if ((tab === 'all' && loadingAll) || (tab === 'mine' && loadingMine))
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a] text-indigo-300">
        Loading gallery...
      </div>
    );

  // Show error only if fetch fails, not if gallery is empty
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a] text-red-400">
        {error}
      </div>
    );

  return (
    <div className="min-h-screen bg-[#0f172a] text-white px-4 md:px-10 py-10">
      <div className="max-w-7xl mx-auto">
        {/* Event Title */}
        <h2 className="text-3xl md:text-4xl font-semibold mb-6 tracking-wide bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
          {/* TODO: Optionally fetch event title here */}
          Event Gallery
        </h2>

        {/* Tabs */}
        <div className="flex gap-6 mb-8 border-b border-white/10">
          <button
            className={`py-2 px-6 font-bold text-lg border-b-4 transition-all ${tab==='all' ? 'border-indigo-400 text-indigo-300' : 'border-transparent text-gray-400 hover:text-indigo-200'}`}
            onClick={() => setTab('all')}
          >
            All Photos
          </button>
          <button
            className={`py-2 px-6 font-bold text-lg border-b-4 transition-all ${tab==='mine' ? 'border-indigo-400 text-indigo-300' : 'border-transparent text-gray-400 hover:text-indigo-200'}`}
            onClick={() => setTab('mine')}
          >
            My Photos {myPhotos.length > 0 && <span className="ml-2 bg-indigo-500 text-white rounded-full px-3 py-1 text-xs font-bold">{myPhotos.length}</span>}
          </button>
        </div>

        {/* Gallery Grid */}
        {tab === 'all' ? (
          photos.length === 0 ? (
            <div className="text-indigo-300 text-lg">No photos uploaded yet.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {photos.map(photo => (
                <div
                  key={photo.photo_id}
                  onClick={() => setSelected(photo)}
                  className="relative group overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-lg hover:border-indigo-400/40 transition-all duration-300 cursor-pointer"
                >
                  <img
                    src={`${import.meta.env.VITE_API_BASE_URL}/${photo.file_path}`}
                    alt="Event"
                    className="w-full h-56 object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
                  <div className="absolute bottom-0 p-3 text-sm text-indigo-200 opacity-0 group-hover:opacity-100 transition">
                    {photo.student_name}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          myPhotos.length === 0 ? (
            <div className="text-indigo-300 text-lg">No photos found for you yet.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {myPhotos.map(photo => (
                <div
                  key={photo.photo_id}
                  onClick={() => setSelected(photo)}
                  className="relative group overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-lg hover:border-indigo-400/40 transition-all duration-300 cursor-pointer"
                >
                  <img
                    src={`${import.meta.env.VITE_API_BASE_URL}/${photo.file_path}`}
                    alt="Event"
                    className="w-full h-56 object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
                  <div className="absolute bottom-0 p-3 text-sm text-indigo-200 opacity-0 group-hover:opacity-100 transition">
                    {photo.student_name}
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
          onClick={() => setSelected(null)}
        >
          <img
            src={`${import.meta.env.VITE_API_BASE_URL}/${selected.file_path}`}
            alt="preview"
            className="max-h-[90vh] max-w-[90vw] rounded-2xl border border-white/20 shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};

export default EventGallery;
