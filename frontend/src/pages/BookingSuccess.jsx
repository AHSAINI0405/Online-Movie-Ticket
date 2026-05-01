import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle2, Download, Printer, QrCode, Home, Calendar, Clock, MapPin, Film, Utensils } from 'lucide-react';

const BookingSuccess = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const ticketRef = useRef(null);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
        const { data } = await axios.get(`/api/bookings/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setBooking(data);
      } catch (err) {
        console.error('Error fetching booking:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [id]);

  const downloadQr = () => {
    if (!booking?.qr_code) return;
    const link = document.createElement('a');
    link.href = booking.qr_code;
    link.download = `CineTick-Ticket-${id.slice(-6)}.png`;
    link.click();
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full" />
    </div>
  );

  if (!booking) return (
    <div className="text-center py-24 text-gray-400">
      <p className="text-2xl font-bold">Booking not found</p>
      <Link to="/" className="text-red-500 hover:text-red-400 mt-4 inline-block font-semibold">Go Home</Link>
    </div>
  );

  const movie   = booking.show?.movie;
  const screen  = booking.show?.screen;
  const theatre = screen?.theatre;
  const showDate = booking.show?.date
    ? new Date(booking.show.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : '—';
  const bookingDate = new Date(booking.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  return (
    <>
      {/* Print-only styles */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #printable-ticket, #printable-ticket * { visibility: visible !important; }
          #printable-ticket { position: fixed; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="max-w-2xl mx-auto pb-16">
        {/* Success Banner */}
        <div className="no-print text-center mb-8">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <CheckCircle2 className="w-12 h-12 text-green-500" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Booking Confirmed!</h1>
          <p className="text-gray-400">Your tickets are ready. Show QR at the theatre entrance.</p>
        </div>

        {/* Ticket Card */}
        <div
          id="printable-ticket"
          ref={ticketRef}
          className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl overflow-hidden shadow-2xl border border-gray-700"
        >
          {/* Movie Header */}
          <div className="relative h-40 overflow-hidden">
            <img
              src={movie?.poster_url}
              alt={movie?.title}
              className="w-full h-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-900" />
            <div className="absolute inset-0 flex items-end p-6">
              <div>
                <p className="text-xs text-red-400 font-bold uppercase tracking-widest mb-1">CineTick Official Ticket</p>
                <h2 className="text-2xl font-extrabold text-white">{movie?.title}</h2>
                <p className="text-gray-300 text-sm">{movie?.genre} · {movie?.language} · {movie?.rating}</p>
              </div>
            </div>
          </div>

          {/* Ticket Details */}
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <InfoItem icon={<Calendar className="w-4 h-4 text-orange-400" />} label="Date" value={showDate} />
              <InfoItem icon={<Clock className="w-4 h-4 text-orange-400" />} label="Show Time" value={booking.show?.start_time} />
              <InfoItem icon={<MapPin className="w-4 h-4 text-orange-400" />} label="Theatre" value={`${theatre?.name}`} />
              <InfoItem icon={<Film className="w-4 h-4 text-orange-400" />} label="Screen" value={screen?.name} />
            </div>

            {/* Seats */}
            <div className="bg-gray-900/60 rounded-xl p-4 mb-4 border border-gray-700">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 font-bold">Seats Booked</p>
              <div className="flex flex-wrap gap-2">
                {booking.seats.map(seat => (
                  <span key={seat} className="bg-red-600/20 border border-red-700 text-red-300 text-sm font-bold px-3 py-1 rounded-lg">
                    {seat}
                  </span>
                ))}
              </div>
            </div>

            {/* Food Items */}
            {booking.food_items?.length > 0 && (
              <div className="bg-gray-900/60 rounded-xl p-4 mb-4 border border-gray-700">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-3 font-bold flex items-center gap-2">
                  <Utensils className="w-3 h-3" /> Food & Beverages
                </p>
                <div className="space-y-2">
                  {booking.food_items.map((f, i) => (
                    <div key={i} className="flex justify-between text-sm text-gray-300">
                      <span>{f.item?.name || 'Item'} × {f.quantity}</span>
                      <span className="text-green-400">₹{(f.item?.price || 0) * f.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Price Summary */}
            <div className="border-t border-gray-700 pt-4 mb-6">
              <div className="flex justify-between text-sm text-gray-400 mb-1">
                <span>Seats ({booking.seats.length})</span>
                <span>
                  ₹{booking.total_price - (booking.food_items?.reduce((s, f) => s + (f.item?.price || 0) * f.quantity, 0) || 0)}
                </span>
              </div>
              {booking.food_items?.length > 0 && (
                <div className="flex justify-between text-sm text-gray-400 mb-1">
                  <span>Food & Beverages</span>
                  <span>₹{booking.food_items.reduce((s, f) => s + (f.item?.price || 0) * f.quantity, 0)}</span>
                </div>
              )}
              <div className="flex justify-between text-xl font-extrabold text-white mt-2">
                <span>Total Paid</span>
                <span className="text-green-400">₹{booking.total_price}</span>
              </div>
            </div>

            {/* QR Code */}
            {booking.qr_code && (
              <div className="flex flex-col sm:flex-row items-center gap-6 bg-white/5 rounded-xl p-4 border border-gray-700 mb-2">
                <img
                  src={booking.qr_code}
                  alt="Booking QR Code"
                  className="w-36 h-36 rounded-lg border-4 border-white/20"
                />
                <div className="text-center sm:text-left">
                  <p className="font-bold text-white mb-1 flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-orange-400" /> Entry QR Code
                  </p>
                  <p className="text-gray-400 text-xs mb-3">Present this at the theatre gate</p>
                  <button
                    id="btn-download-qr"
                    onClick={downloadQr}
                    className="no-print flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-sm px-4 py-2 rounded-lg font-semibold transition"
                  >
                    <Download className="w-4 h-4" /> Download QR
                  </button>
                </div>
              </div>
            )}

            {/* Booking Meta */}
            <div className="mt-4 text-xs text-gray-600 border-t border-gray-800 pt-3 flex justify-between">
              <span>Booking ID: {booking._id}</span>
              <span>Booked: {bookingDate}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="no-print flex flex-col sm:flex-row gap-3 mt-6">
          <button
            id="btn-print-receipt"
            onClick={handlePrintReceipt}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold transition shadow-lg"
          >
            <Printer className="w-5 h-5" /> Download / Print Receipt
          </button>
          <Link
            to="/my-bookings"
            className="flex-1 flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-xl font-bold transition"
          >
            <Home className="w-5 h-5" /> My Bookings
          </Link>
        </div>
      </div>
    </>
  );
};

const InfoItem = ({ icon, label, value }) => (
  <div className="flex flex-col gap-1">
    <span className="flex items-center gap-1.5 text-xs text-gray-500 uppercase tracking-wider font-semibold">{icon} {label}</span>
    <span className="text-white font-semibold text-sm">{value || '—'}</span>
  </div>
);

export default BookingSuccess;
