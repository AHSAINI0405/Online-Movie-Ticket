import React, { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Ticket, X, QrCode, Download, AlertTriangle, Calendar, Clock, MapPin, Users, ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const MyBookings = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedQr, setExpandedQr] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const fetchBookings = async () => {
    try {
      const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
      const { data } = await axios.get('/api/bookings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(data);
    } catch (err) {
      setError('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchBookings();
    else setLoading(false);
  }, [user]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) return;
    setCancelling(bookingId);
    try {
      const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
      await axios.patch(`/api/bookings/${bookingId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(prev => prev.map(b =>
        b._id === bookingId ? { ...b, payment_status: 'cancelled' } : b
      ));
    } catch (err) {
      alert(err.response?.data?.message || 'Cancellation failed');
    } finally {
      setCancelling(null);
    }
  };

  const downloadQr = (qrDataUrl, bookingId) => {
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `CineTick-QR-${bookingId.slice(-6)}.png`;
    link.click();
  };

  const statusColors = {
    completed: 'bg-green-500/20 text-green-400 border-green-700',
    pending:   'bg-yellow-500/20 text-yellow-400 border-yellow-700',
    cancelled: 'bg-red-500/20 text-red-400 border-red-800',
    failed:    'bg-gray-500/20 text-gray-400 border-gray-700',
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6">
        <Ticket className="w-20 h-20 text-gray-600" />
        <h2 className="text-2xl font-bold text-gray-300">Please login to view your bookings</h2>
        <Link to="/login" className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-bold transition">
          Login
        </Link>
      </div>
    );
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto pb-16 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Ticket className="w-8 h-8 text-red-500" />
        <div>
          <h1 className="text-3xl font-bold">My Bookings</h1>
          <p className="text-gray-400 text-sm">{bookings.length} booking{bookings.length !== 1 ? 's' : ''} found</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-700 text-red-400 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          {error}
        </div>
      )}

      {bookings.length === 0 && !error && (
        <div className="text-center py-24 text-gray-500 flex flex-col items-center gap-4">
          <Ticket className="w-16 h-16 opacity-30" />
          <p className="text-xl font-medium">No bookings yet</p>
          <Link to="/" className="text-red-500 hover:text-red-400 font-semibold">Browse Movies →</Link>
        </div>
      )}

      {bookings.map(booking => {
        const movie  = booking.show?.movie;
        const screen = booking.show?.screen;
        const theatre = screen?.theatre;
        const showDate = booking.show?.date ? new Date(booking.show.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '—';
        const isCancelled = booking.payment_status === 'cancelled';
        const isQrOpen = expandedQr === booking._id;

        return (
          <div
            key={booking._id}
            id={`booking-${booking._id}`}
            className={`bg-gray-800 rounded-2xl overflow-hidden border transition-all duration-300 ${isCancelled ? 'border-red-900/50 opacity-70' : 'border-gray-700 hover:border-gray-600'}`}
          >
            {/* Movie Banner */}
            <div className="flex flex-col sm:flex-row">
              {/* Poster */}
              <div className="sm:w-28 h-32 sm:h-auto flex-shrink-0 relative overflow-hidden">
                {movie?.poster_url
                  ? <img src={movie.poster_url} alt={movie.title} className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-gray-700 flex items-center justify-center"><Ticket className="w-10 h-10 text-gray-500" /></div>
                }
                {isCancelled && (
                  <div className="absolute inset-0 bg-red-900/60 flex items-center justify-center">
                    <span className="text-red-300 font-bold text-xs uppercase tracking-widest rotate-[-30deg]">Cancelled</span>
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="flex-1 p-5">
                <div className="flex flex-wrap justify-between items-start gap-3 mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-white">{movie?.title || 'Movie'}</h3>
                    <p className="text-gray-400 text-sm mt-0.5">{movie?.genre}</p>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${statusColors[booking.payment_status] || statusColors.pending}`}>
                    {booking.payment_status.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-300 mb-4">
                  <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-orange-400 flex-shrink-0" /> {showDate}</div>
                  <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-orange-400 flex-shrink-0" /> {booking.show?.start_time}</div>
                  <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-orange-400 flex-shrink-0" /> {theatre?.name}, {theatre?.city}</div>
                  <div className="flex items-center gap-2"><Users className="w-4 h-4 text-orange-400 flex-shrink-0" /> Seats: <span className="font-semibold text-white">{booking.seats.join(', ')}</span></div>
                </div>

                {/* Food items */}
                {booking.food_items?.length > 0 && (
                  <div className="mb-3 text-sm text-gray-400">
                    🍿 Food: {booking.food_items.map(f => `${f.item?.name || 'Item'} x${f.quantity}`).join(', ')}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-700">
                  <span className="text-xl font-bold text-green-400">₹{booking.total_price}</span>
                  <div className="flex flex-wrap gap-2">
                    {/* QR Toggle */}
                    {booking.qr_code && (
                      <button
                        onClick={() => setExpandedQr(isQrOpen ? null : booking._id)}
                        id={`btn-qr-${booking._id}`}
                        className="flex items-center gap-1.5 text-sm border border-gray-600 hover:border-orange-500 text-gray-300 hover:text-orange-400 px-3 py-1.5 rounded-lg transition"
                      >
                        <QrCode className="w-4 h-4" />
                        {isQrOpen ? 'Hide QR' : 'Show QR'}
                        {isQrOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    )}
                    {/* View Receipt */}
                    {!isCancelled && (
                      <Link
                        to={`/booking-success/${booking._id}`}
                        id={`btn-receipt-${booking._id}`}
                        className="flex items-center gap-1.5 text-sm border border-blue-700 hover:border-blue-500 text-blue-400 hover:text-blue-300 px-3 py-1.5 rounded-lg transition"
                      >
                        <Download className="w-4 h-4" /> Receipt
                      </Link>
                    )}
                    {/* Cancel */}
                    {!isCancelled && (
                      <button
                        onClick={() => handleCancel(booking._id)}
                        id={`btn-cancel-${booking._id}`}
                        disabled={cancelling === booking._id}
                        className="flex items-center gap-1.5 text-sm border border-red-800 hover:border-red-600 text-red-400 hover:text-red-300 px-3 py-1.5 rounded-lg transition disabled:opacity-50"
                      >
                        <X className="w-4 h-4" />
                        {cancelling === booking._id ? 'Cancelling…' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* QR Panel */}
            {isQrOpen && booking.qr_code && (
              <div className="border-t border-gray-700 bg-gray-900/50 p-6 flex flex-col sm:flex-row items-center gap-6">
                <img src={booking.qr_code} alt="QR Code" className="w-40 h-40 rounded-xl border-4 border-white/10 shadow-xl" />
                <div className="text-center sm:text-left">
                  <p className="font-bold text-white text-lg mb-1">Your Ticket QR</p>
                  <p className="text-gray-400 text-sm mb-4">Show this at the theatre entrance</p>
                  <button
                    onClick={() => downloadQr(booking.qr_code, booking._id)}
                    id={`btn-download-qr-${booking._id}`}
                    className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-5 py-2 rounded-lg font-semibold transition text-sm"
                  >
                    <Download className="w-4 h-4" /> Download QR
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default MyBookings;
