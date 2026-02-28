
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './homeFeed.css';

const StudentFeed = () => {
  const [active, setActive] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [published, setPublished] = useState([]);
  const [loading, setLoading] = useState(true);


  const navigate = useNavigate();
  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/events/home-feed`)
      .then(res => res.json())
      .then(data => {
        setActive(data.active || []);
        setUpcoming(data.upcoming || []);
        setPublished(data.published || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="feed-container">
      <h3 style={{fontSize: '2rem', fontWeight: 700, marginBottom: 18}}>College Events Feed</h3>
      {loading && <div>Loading events...</div>}
      {!loading && active.length === 0 && upcoming.length === 0 && published.length === 0 && <div>No events found.</div>}

      {/* Active Events */}
      {active.length > 0 && <>
        <h4 style={{fontSize: '1.3rem', fontWeight: 600, margin: '18px 0 8px'}}>🔥 Live / Active Events</h4>
        <div className="event-grid">
          {active.map(event => (
            <div
              key={event.id}
              className="event-card"
              onClick={() => navigate(`/event/${event.id}`)}
            >
              <img src={`${import.meta.env.VITE_API_BASE_URL}/${event.cover_image}`} alt={event.title} />
              <div className="event-overlay">
                <h3 className="event-title">{event.title}</h3>
                <div className="event-date">{event.start_date} - {event.end_date}</div>
              </div>
              <button className="event-badge" style={{background:'#2962ff'}}>Upload Now</button>
            </div>
          ))}
        </div>
      </>}

      {/* Upcoming Events */}
      {upcoming.length > 0 && <>
        <h4 style={{fontSize: '1.3rem', fontWeight: 600, margin: '18px 0 8px'}}>📅 Upcoming Events</h4>
        <div className="event-grid">
          {upcoming.map(event => {
            function getDaysLeft(dateString) {
              if (!dateString) return null;
              const eventDate = new Date(dateString + "T00:00:00");
              const today = new Date();
              today.setHours(0,0,0,0);
              const diff = eventDate - today;
              const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
              return days;
            }
            const days = getDaysLeft(event.date);
            return (
              <div
                key={event.id}
                className="event-card upcoming"
                style={{filter:'grayscale(0.7)', opacity:0.7, cursor:'not-allowed'}}
              >
                <img src={`${import.meta.env.VITE_API_BASE_URL}/${event.cover_image}`} alt={event.title} />
                <div className="event-overlay">
                  <h3 className="event-title">{event.title}</h3>
                  <div className="event-date">
                    {days < 0
                      ? "Event finished"
                      : days === 0
                        ? "Today"
                        : days === 1
                          ? "Tomorrow"
                          : `Starts in ${days} days`}
                  </div>
                </div>
                <div className="event-badge" style={{background:'#aaa'}}>Upcoming</div>
              </div>
            );
          })}
        </div>
      </>}

      {/* Published Events */}
      {published.length > 0 && <>
        <h4 style={{fontSize: '1.3rem', fontWeight: 600, margin: '18px 0 8px'}}>🖼 Published Events</h4>
        <div className="event-grid">
          {published.map(event => (
            <div
              key={event.id}
              className="event-card"
              onClick={() => navigate(`/event/${event.id}`)}
            >
              <img src={`${import.meta.env.VITE_API_BASE_URL}/${event.cover_image}`} alt={event.title} />
              <div className="event-overlay">
                <h3 className="event-title">{event.title}</h3>
                <div className="event-date">{event.start_date}</div>
              </div>
              <div className="event-badge">Gallery</div>
            </div>
          ))}
        </div>
      </>}
    </div>
  );
};

export default StudentFeed;
