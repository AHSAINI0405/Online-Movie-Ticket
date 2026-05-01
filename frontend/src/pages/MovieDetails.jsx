import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Clock, Calendar, Star, PlayCircle, ChevronRight, Film,
  Globe, Users, AlertCircle, CheckCircle2
} from 'lucide-react';

/** Extract YouTube embed URL from any YouTube link format */
const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1` : null;
};

/** Parse "10:30 AM" + date string into a real Date object */
const parseShowDateTime = (showDate, startTime) => {
  const dt = new Date(showDate);
  if (startTime) {
    const m = startTime.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (m) {
      let h = parseInt(m[1]);
      const min = parseInt(m[2]);
      const p = m[3].toUpperCase();
      if (p === 'PM' && h !== 12) h += 12;
      if (p === 'AM' && h === 12) h = 0;
      dt.setHours(h, min, 0, 0);
    }
  }
  return dt;
};

const MovieDetails = () => {
  const { id } = useParams();
  const [movie, setMovie]           = useState(null);
  const [shows, setShows]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showTrailer, setShowTrailer]   = useState(false);
  const [groupedShows, setGroupedShows] = useState({});

  const dateOptions = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    return d;
  });

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const { data } = await axios.get(`/api/movies/${id}`);
        setMovie(data);
      } catch (err) {
        console.error('Error fetching movie:', err);
      }
    };
    fetchMovie();
    setSelectedDate(dateOptions[0]);
  }, [id]);

  useEffect(() => {
    if (!selectedDate) return;
    const fetchShows = async () => {
      try {
        const dateStr = selectedDate.toISOString().split('T')[0];
        const { data } = await axios.get(`/api/theatres/shows/by-movie?movieId=${id}&date=${dateStr}`);
        setShows(data);

        // Group by theatre
        const grouped = data.reduce((acc, show) => {
          const tid = show.screen?.theatre?._id || 'unknown';
          if (!acc[tid]) acc[tid] = { theatre: show.screen?.theatre, shows: [] };
          acc[tid].shows.push(show);
          return acc;
        }, {});
        setGroupedShows(grouped);
      } catch (err) {
        console.error('Error fetching shows:', err);
        setShows([]);
        setGroupedShows({});
      } finally {
        setLoading(false);
      }
    };
    fetchShows();
  }, [id, selectedDate]);

  if (loading || !movie) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const embedUrl   = getYouTubeEmbedUrl(movie.trailer_url);
  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : '';

  return (
    <div className="space-y-10 pb-16">
      {/* ── Movie Hero Banner ── */}
      <div className="relative rounded-2xl overflow-hidden shadow-2xl">
        <div className="absolute inset-0">
          <img src={movie.poster_url} alt="" className="w-full h-full object-cover blur-xl scale-110 opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/90 to-gray-900/60" />
        </div>

        <div className="relative flex flex-col md:flex-row gap-8 p-6 md:p-10">
          {/* Poster */}
          <div className="w-48 md:w-56 flex-shrink-0 mx-auto md:mx-0">
            <div className="rounded-xl overflow-hidden shadow-2xl border-2 border-gray-700">
              <img src={movie.poster_url} alt={movie.title} className="w-full h-full object-cover" />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 flex flex-col justify-center">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="bg-red-600 text-xs font-bold px-2 py-1 rounded text-white uppercase tracking-widest">
                {movie.rating || 'U/A'}
              </span>
              {movie.genre?.split(',').map(g => (
                <span key={g} className="bg-gray-700/80 text-xs font-semibold px-2 py-1 rounded text-gray-300 border border-gray-600">
                  {g.trim()}
                </span>
              ))}
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-3 text-white leading-tight">{movie.title}</h1>

            <div className="flex flex-wrap items-center gap-5 text-sm text-gray-400 mb-5">
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-orange-400" /> {movie.duration} min</span>
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-orange-400" /> {releaseYear}</span>
              <span className="flex items-center gap-1.5"><Globe className="w-4 h-4 text-orange-400" /> {movie.language}</span>
              <span className="flex items-center gap-1.5 bg-yellow-900/40 border border-yellow-700 px-2 py-0.5 rounded-full text-yellow-400 font-bold">
                <Star className="w-4 h-4 fill-yellow-400" /> IMDb
              </span>
            </div>

            <p className="text-gray-300 leading-relaxed mb-6 max-w-2xl">{movie.description}</p>

            {movie.cast?.length > 0 && (
              <div className="mb-6">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-2 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> Cast
                </p>
                <div className="flex flex-wrap gap-2">
                  {movie.cast.map(actor => (
                    <span key={actor} className="bg-gray-800 border border-gray-700 text-gray-300 text-xs px-3 py-1 rounded-full">
                      {actor}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Trailer Button */}
            {embedUrl && (
              <button
                id="btn-watch-trailer"
                onClick={() => setShowTrailer(true)}
                className="flex items-center gap-3 w-fit bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-3 rounded-xl font-semibold transition backdrop-blur-sm group"
              >
                <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center group-hover:scale-110 transition">
                  <PlayCircle className="w-5 h-5" />
                </div>
                Watch Official Trailer
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── YouTube Trailer Modal ── */}
      {showTrailer && embedUrl && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setShowTrailer(false)}
        >
          <div
            className="w-full max-w-4xl aspect-video rounded-2xl overflow-hidden shadow-2xl border border-gray-700"
            onClick={e => e.stopPropagation()}
          >
            <iframe
              id="trailer-iframe"
              src={`${embedUrl}&autoplay=1`}
              title={`${movie.title} Trailer`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <button
            onClick={() => setShowTrailer(false)}
            className="absolute top-4 right-4 text-white bg-gray-800 hover:bg-gray-700 w-10 h-10 rounded-full flex items-center justify-center font-bold text-xl transition"
          >
            ×
          </button>
        </div>
      )}

      {/* ── Showtimes Section ── */}
      <div>
        <h2 className="text-2xl font-bold mb-6 border-l-4 border-red-500 pl-3">Book Tickets</h2>

        {/* Date Selector */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-3">
          {dateOptions.map((date, idx) => {
            const isSelected = selectedDate?.toDateString() === date.toDateString();
            return (
              <button
                key={idx}
                id={`date-btn-${idx}`}
                onClick={() => setSelectedDate(date)}
                className={`flex-shrink-0 flex flex-col items-center px-5 py-3 rounded-xl font-semibold transition border ${
                  isSelected
                    ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-500/20'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700'
                }`}
              >
                <span className="text-xs uppercase tracking-wider">
                  {idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : date.toLocaleDateString('en-IN', { weekday: 'short' })}
                </span>
                <span className="text-lg font-bold">{date.getDate()}</span>
                <span className="text-xs">{date.toLocaleDateString('en-IN', { month: 'short' })}</span>
              </button>
            );
          })}
        </div>

        {/* Theatre Groups */}
        {Object.keys(groupedShows).length === 0 ? (
          <div className="text-center py-16 text-gray-500 bg-gray-800/50 rounded-2xl border border-dashed border-gray-700">
            <Film className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-semibold">No shows scheduled for this date</p>
            <p className="text-sm mt-1">Try a different date</p>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.values(groupedShows).map(({ theatre, shows: theatreShows }) => (
              <div key={theatre?._id} className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-gray-600 transition">
                <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                  <div className="md:w-1/3">
                    <h3 className="text-lg font-bold flex items-center gap-2 text-white">
                      <CheckCircle2 className="text-green-500 w-5 h-5 flex-shrink-0" />
                      {theatre?.name}
                    </h3>
                    <p className="text-gray-400 text-sm mt-0.5 ml-7">{theatre?.city}</p>
                    <p className="text-xs text-gray-500 ml-7 mt-0.5">{theatre?.address}</p>
                  </div>

                  <div className="md:w-2/3 flex flex-wrap gap-3">
                    {theatreShows
                      .filter(show => !show.is_expired) // Hide expired shows
                      .map(show => {
                        const totalSeats = (show.screen?.layout?.rows || 0) * (show.screen?.layout?.cols || 0);
                        const availableSeats = totalSeats - (show.booked_seats?.length || 0);

                        return (
                          <Link
                            key={show._id}
                            to={`/book/${show._id}`}
                            id={`show-btn-${show._id}`}
                            className="group flex flex-col items-center border border-gray-600 hover:border-red-500 hover:bg-red-950/30 rounded-xl p-3 min-w-[110px] transition"
                          >
                            <span className="text-green-400 font-bold text-sm group-hover:text-green-300">{show.start_time}</span>
                            <span className="text-xs text-gray-500 mt-0.5">Normal ₹{show.prices?.normal}</span>
                            <span className="text-xs text-orange-400 mt-0.5">VIP ₹{show.prices?.vip}</span>
                            <span className={`text-xs mt-1 font-semibold ${availableSeats < 10 ? 'text-red-400' : 'text-gray-400'}`}>
                              {availableSeats} left
                            </span>
                            <ChevronRight className="w-3 h-3 text-gray-500 group-hover:text-red-400 mt-1 transition" />
                          </Link>
                        );
                      })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetails;
