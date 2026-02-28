import React, { useEffect, useState } from "react";

const EventModeration = ({ eventId }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  const staffId = user?.user_id;
  const [photos, setPhotos] = useState(null);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    if (!staffId || !eventId) return;
    let cancelled = false;
    fetch(`/api/moderation?staffId=${staffId}&eventId=${eventId}`)
      .then(res => res.json())
      .then(data => {
        if (!cancelled) {
          setPhotos(Array.isArray(data) ? data : (data.pending_photos || []));
          setLoading(true);
        }
      });
    return () => { cancelled = true; };
  }, [staffId, eventId]);

  const handleAction = async (photoId, action) => {
    if (action === "reject") {
      await fetch(`http://localhost:8000/photos/${photoId}/reject`, { method: "PUT" });
      setPhotos(prev => prev.filter(p => p.photo_id !== photoId));
    }
  };

  const publishEvent = async () => {
    setPublishing(true);
    await fetch(`http://localhost:8000/events/${eventId}/publish`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ publish: true })
    });
    setPublishing(false);
    alert("Event Published! Students can now view photos.");
  };

  if (!staffId) return <p>Login required. Please log in as staff.</p>;
  if (loading || photos === null) return <p>Loading uploads...</p>;

  return (
    <div style={{ maxWidth: 700, margin: "2rem auto" }}>
      <h2>Moderate Event Photos</h2>
      <button onClick={publishEvent} className="publish" disabled={publishing} style={{ marginBottom: 24, padding: "0.7rem 2rem", background: "#1976d2", color: "#fff", border: "none", borderRadius: 6, fontSize: "1.1rem", fontWeight: "bold" }}>
        {publishing ? "Publishing..." : "Publish Event"}
      </button>
      {photos.length === 0 ? (
        <p>No uploads yet. You can publish event.</p>
      ) : (
        photos.map(photo => (
          <div key={photo.photo_id} className="review-card" style={{ marginBottom: 32, border: "1px solid #ccc", borderRadius: 8, padding: 16 }}>
            <img src={`http://localhost:8000/${photo.file_path}`} width="250" style={{ borderRadius: 4 }} alt="Photo preview" />
            <p>Uploaded by: {photo.student_name}</p>
            <button onClick={() => handleAction(photo.photo_id, "approve")} style={{ marginRight: 12, padding: "0.5rem 1.2rem", background: "#388e3c", color: "#fff", border: "none", borderRadius: 4, fontWeight: "bold" }}>Approve</button>
            <button onClick={() => handleAction(photo.photo_id, "reject")} style={{ padding: "0.5rem 1.2rem", background: "#d32f2f", color: "#fff", border: "none", borderRadius: 4, fontWeight: "bold" }}>Reject</button>
          </div>
        ))
      )}
    </div>
  );
};

export default EventModeration;
