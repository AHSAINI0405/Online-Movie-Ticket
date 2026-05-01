import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Monitor, Loader2, CreditCard, ShieldCheck, AlertTriangle } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import io from 'socket.io-client';

const socket = io('http://localhost:5000', { autoConnect: true });

// Luhn algorithm check for basic card validation
const isValidCard = (num) => {
  const digits = num.replace(/\s/g, '');
  if (digits.length !== 16 || isNaN(digits)) return false;
  return true;
};

const SeatSelection = () => {
  const { showId } = useParams();
  const navigate   = useNavigate();
  const { user }   = useContext(AuthContext);

  const [show, setShow]               = useState(null);
  const [foodItems, setFoodItems]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [foodCart, setFoodCart]       = useState([]);
  const [step, setStep]               = useState(1);
  const [lockedSeats, setLockedSeats] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError]             = useState('');

  // Payment form state
  const [card, setCard] = useState({
    number: '', name: '', expiry: '', cvv: '',
  });
  const [cardError, setCardError] = useState('');

  // ── Fetch show data ──────────────────────────────────────────────────────
  useEffect(() => {
    const fetchShow = async () => {
      try {
        const { data } = await axios.get(`/api/theatres/shows/${showId}`);
        setShow(data);
        // Fetch food items for this theatre
        const theatreId = data.screen?.theatre?._id;
        if (theatreId) {
          const { data: food } = await axios.get(`/api/food?theatreId=${theatreId}`);
          setFoodItems(food);
        }
      } catch (err) {
        setError('Could not load show information.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchShow();
  }, [showId]);

  // ── Socket.io seat locking ────────────────────────────────────────────────
  useEffect(() => {
    socket.on('seat_locked', (data) => {
      if (data.showId === showId) {
        setLockedSeats(prev => [...new Set([...prev, data.seatId])]);
      }
    });
    socket.on('seat_unlocked', (data) => {
      if (data.showId === showId) {
        setLockedSeats(prev => prev.filter(s => s !== data.seatId));
      }
    });
    return () => { socket.off('seat_locked'); socket.off('seat_unlocked'); };
  }, [showId]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full" />
    </div>
  );

  if (error || !show) return (
    <div className="text-center py-20 text-red-400 flex flex-col items-center gap-3">
      <AlertTriangle className="w-12 h-12" />
      <p className="text-xl font-bold">{error || 'Show not found'}</p>
    </div>
  );

  // ── Seat Grid Setup ──────────────────────────────────────────────────────
  const layout     = show.screen?.layout || { rows: 10, cols: 10, vip_rows: 2 };
  const rowLabels  = Array.from({ length: layout.rows }, (_, i) => String.fromCharCode(65 + i));
  const bookedSeats = [...(show.booked_seats || []), ...lockedSeats];

  const isVip = (rowIdx) => rowIdx < layout.vip_rows;
  const seatPrice = (rowIdx) => isVip(rowIdx) ? show.prices.vip : show.prices.normal;

  const toggleSeat = (seatId, rowIdx) => {
    if (bookedSeats.includes(seatId)) return;
    if (selectedSeats.includes(seatId)) {
      setSelectedSeats(prev => prev.filter(s => s !== seatId));
      socket.emit('unlock_seat', { showId, seatId });
    } else {
      setSelectedSeats(prev => [...prev, seatId]);
      socket.emit('lock_seat', { showId, seatId });
    }
  };

  // ── Price Calculation ─────────────────────────────────────────────────────
  const seatTotal = selectedSeats.reduce((sum, seatId) => {
    const rowLabel = seatId.charAt(0);
    const rowIdx   = rowLabels.indexOf(rowLabel);
    return sum + seatPrice(rowIdx);
  }, 0);

  const foodTotal = foodCart.reduce((s, f) => s + f.price * f.quantity, 0);
  const grandTotal = seatTotal + foodTotal;

  // ── Food helpers ──────────────────────────────────────────────────────────
  const addFood = (item) => {
    setFoodCart(prev => {
      const ex = prev.find(f => f._id === item._id);
      if (ex) return prev.map(f => f._id === item._id ? { ...f, quantity: f.quantity + 1 } : f);
      return [...prev, { ...item, quantity: 1 }];
    });
  };
  const removeFood = (itemId) => {
    setFoodCart(prev => {
      const ex = prev.find(f => f._id === itemId);
      if (ex?.quantity === 1) return prev.filter(f => f._id !== itemId);
      return prev.map(f => f._id === itemId ? { ...f, quantity: f.quantity - 1 } : f);
    });
  };

  // ── Card formatting ───────────────────────────────────────────────────────
  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };
  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  // ── Payment handler ───────────────────────────────────────────────────────
  const handlePayment = async () => {
    if (!user) { navigate('/login'); return; }

    // Validate card
    if (!isValidCard(card.number)) { setCardError('Enter a valid 16-digit card number.'); return; }
    if (!card.name.trim()) { setCardError('Enter cardholder name.'); return; }
    if (card.expiry.length < 5) { setCardError('Enter valid expiry (MM/YY).'); return; }
    if (card.cvv.length < 3) { setCardError('Enter valid CVV.'); return; }
    setCardError('');

    setIsProcessing(true);
    try {
      const token  = JSON.parse(localStorage.getItem('userInfo'))?.token;
      const config = { headers: { Authorization: `Bearer ${token}` } };

      // Mock payment processing
      await axios.post('/api/payment/process', { amount: grandTotal }, config);

      // Create booking
      const { data: booking } = await axios.post('/api/bookings', {
        showId,
        seats: selectedSeats,
        total_price: grandTotal,
        food_items: foodCart.map(f => ({ item: f._id, quantity: f.quantity })),
      }, config);

      navigate(`/booking-success/${booking._id}`);
    } catch (err) {
      setCardError(err.response?.data?.message || 'Payment failed. Please try again.');
      setIsProcessing(false);
    }
  };

  const categoryEmoji = { Popcorn: '🍿', Beverages: '🥤', Snacks: '🌮', Combos: '🎁' };

  const foodByCategory = foodItems.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="max-w-5xl mx-auto pb-24">
      {/* Show Info Banner */}
      <div className="bg-gray-800 rounded-xl p-4 mb-6 flex flex-wrap gap-4 items-center border border-gray-700">
        {show.movie?.poster_url && (
          <img src={show.movie.poster_url} alt="" className="w-12 h-16 object-cover rounded-lg flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-lg text-white truncate">{show.movie?.title}</h2>
          <p className="text-sm text-gray-400">
            {show.screen?.theatre?.name} · {show.screen?.name} · {show.start_time} · {new Date(show.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-xs text-gray-400">Normal / VIP</p>
          <p className="font-bold text-orange-400">₹{show.prices?.normal} / ₹{show.prices?.vip}</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex justify-center mb-8">
        <ul className="flex items-center w-full max-w-lg">
          {['Seats', 'Food & Drink', 'Payment'].map((label, i) => (
            <React.Fragment key={i}>
              <li className="flex flex-col items-center flex-shrink-0">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition ${
                  step > i + 1 ? 'bg-green-500 border-green-500 text-white' :
                  step === i + 1 ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-500/30' :
                  'bg-gray-800 border-gray-600 text-gray-500'
                }`}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                <span className={`mt-1.5 text-xs font-semibold ${step === i + 1 ? 'text-white' : 'text-gray-500'}`}>{label}</span>
              </li>
              {i < 2 && <div className={`flex-1 h-0.5 mx-2 ${step > i + 1 ? 'bg-green-500' : 'bg-gray-700'}`} />}
            </React.Fragment>
          ))}
        </ul>
      </div>

      {/* ── STEP 1: Seat Selection ────────────────────────────────────── */}
      {step === 1 && (
        <div className="bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl border border-gray-700">
          {/* Screen */}
          <div className="w-full mb-10 flex flex-col items-center">
            <div className="w-3/4 h-2 bg-gradient-to-r from-transparent via-gray-400 to-transparent rounded-full opacity-50 mb-2" />
            <p className="text-xs text-gray-500 tracking-[0.4em] uppercase font-semibold">Screen This Way</p>
          </div>

          {/* Seat Grid */}
          <div className="overflow-x-auto">
            <div className="inline-block min-w-max">
              {rowLabels.map((row, rowIdx) => (
                <div key={row} className="flex items-center gap-2 mb-1.5 justify-center">
                  <span className={`w-6 text-center text-xs font-bold ${isVip(rowIdx) ? 'text-orange-400' : 'text-gray-500'}`}>{row}</span>
                  <div className="flex gap-1.5">
                    {Array.from({ length: layout.cols }, (_, colIdx) => {
                      const seatId   = `${row}${colIdx + 1}`;
                      const isBooked = bookedSeats.includes(seatId);
                      const isSel    = selectedSeats.includes(seatId);
                      const vip      = isVip(rowIdx);
                      // Aisle gap in the middle
                      return (
                        <React.Fragment key={seatId}>
                          {colIdx === Math.floor(layout.cols / 2) && <div className="w-4" />}
                          <button
                            onClick={() => toggleSeat(seatId, rowIdx)}
                            disabled={isBooked}
                            title={`${seatId} - ${vip ? `VIP ₹${show.prices.vip}` : `₹${show.prices.normal}`}`}
                            className={`
                              w-7 h-7 rounded-t-lg rounded-b-[3px] text-[9px] font-bold transition-all duration-150 border
                              ${isBooked ? 'bg-gray-700 border-gray-600 cursor-not-allowed opacity-40' :
                                isSel ? 'bg-red-500 border-red-400 scale-110 shadow-lg shadow-red-500/40' :
                                vip ? 'bg-orange-900/30 border-orange-700 hover:bg-orange-700/50 hover:border-orange-500' :
                                'bg-gray-700/30 border-gray-600 hover:bg-gray-600 hover:border-gray-400'}
                            `}
                          />
                        </React.Fragment>
                      );
                    })}
                  </div>
                  <span className={`w-6 text-center text-xs font-bold ${isVip(rowIdx) ? 'text-orange-400' : 'text-gray-500'}`}>{row}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-xs">
            {[
              { color: 'bg-gray-700/30 border-gray-600', label: 'Available (Normal)' },
              { color: 'bg-orange-900/30 border-orange-700', label: `VIP (₹${show.prices?.vip})` },
              { color: 'bg-red-500 border-red-400', label: 'Selected' },
              { color: 'bg-gray-700 border-gray-600 opacity-40', label: 'Booked' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-2">
                <div className={`w-5 h-5 rounded-t-md border ${color}`} />
                <span className="text-gray-400">{label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── STEP 2: Food & Beverage ───────────────────────────────────── */}
      {step === 2 && (
        <div className="flex flex-col md:flex-row gap-6">
          {/* Food Menu */}
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-5">Grab a Bite! 🍿</h2>
            {foodItems.length === 0 ? (
              <div className="text-center text-gray-500 py-16 bg-gray-800 rounded-2xl border border-dashed border-gray-700">
                <p>No food items available for this theatre</p>
              </div>
            ) : (
              Object.entries(foodByCategory).map(([cat, items]) => (
                <div key={cat} className="mb-6">
                  <h3 className="text-sm font-bold text-orange-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    {categoryEmoji[cat] || '🍽'} {cat}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {items.map(item => {
                      const cartItem = foodCart.find(f => f._id === item._id);
                      return (
                        <div
                          key={item._id}
                          className="flex items-center justify-between bg-gray-800 border border-gray-700 hover:border-orange-600 p-4 rounded-xl transition"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-900 rounded-lg flex items-center justify-center text-xl flex-shrink-0">
                              {categoryEmoji[item.category] || '🍽'}
                            </div>
                            <div>
                              <p className="font-semibold text-white text-sm">{item.name}</p>
                              <p className="text-green-400 text-sm font-bold">₹{item.price}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {cartItem ? (
                              <>
                                <button onClick={() => removeFood(item._id)} className="w-7 h-7 rounded-full bg-gray-700 hover:bg-red-700 text-white font-bold transition">−</button>
                                <span className="w-5 text-center font-bold text-white">{cartItem.quantity}</span>
                                <button onClick={() => addFood(item)} className="w-7 h-7 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-bold transition">+</button>
                              </>
                            ) : (
                              <button
                                onClick={() => addFood(item)}
                                id={`add-food-${item._id}`}
                                className="text-sm border border-orange-600 text-orange-400 hover:bg-orange-600 hover:text-white px-4 py-1.5 rounded-lg transition font-semibold"
                              >
                                Add
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Order Summary */}
          <div className="md:w-80 bg-gray-800 border border-gray-700 rounded-2xl p-6 h-fit sticky top-24">
            <h3 className="font-bold text-xl mb-4 border-b border-gray-700 pb-3">Order Summary</h3>
            <div className="space-y-2 text-sm text-gray-300 mb-4">
              <div className="flex justify-between">
                <span>Tickets ({selectedSeats.length})</span>
                <span>₹{seatTotal}</span>
              </div>
              {foodCart.map(item => (
                <div key={item._id} className="flex justify-between text-gray-400">
                  <span>{item.name} ×{item.quantity}</span>
                  <span>₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-700 pt-3 flex justify-between font-bold text-lg mb-5">
              <span>Grand Total</span>
              <span className="text-green-400">₹{grandTotal}</span>
            </div>
            <button
              onClick={() => setStep(3)}
              id="btn-proceed-payment"
              className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold transition shadow-lg"
            >
              Proceed to Payment
            </button>
            <button
              onClick={() => setStep(1)}
              className="w-full mt-2 text-gray-400 hover:text-white text-sm py-2 transition"
            >
              ← Back to Seats
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 3: Payment ───────────────────────────────────────────── */}
      {step === 3 && (
        <div className="max-w-lg mx-auto">
          <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-6 border-b border-gray-700">
              <div className="flex items-center gap-3 mb-1">
                <ShieldCheck className="w-5 h-5 text-green-400" />
                <span className="text-sm text-green-400 font-semibold">Secure Payment</span>
              </div>
              <h2 className="text-2xl font-bold text-white">Pay ₹{grandTotal}</h2>
              <p className="text-gray-400 text-sm mt-1">{selectedSeats.length} Seat(s) + {foodCart.length > 0 ? 'Food' : 'No Food'}</p>
            </div>

            {/* Card Form */}
            <div className="p-6 space-y-4">
              {/* Card Number */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Card Number</label>
                <div className="relative">
                  <input
                    id="card-number"
                    type="text"
                    inputMode="numeric"
                    placeholder="1234 5678 9012 3456"
                    value={card.number}
                    onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                    maxLength={19}
                    className="w-full bg-gray-900 border border-gray-600 focus:border-red-500 rounded-xl px-4 py-3 text-white font-mono text-lg tracking-widest outline-none transition pr-12"
                  />
                  <CreditCard className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                </div>
              </div>

              {/* Cardholder Name */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Name on Card</label>
                <input
                  id="card-name"
                  type="text"
                  placeholder="JOHN DOE"
                  value={card.name}
                  onChange={(e) => setCard({ ...card, name: e.target.value.toUpperCase() })}
                  className="w-full bg-gray-900 border border-gray-600 focus:border-red-500 rounded-xl px-4 py-3 text-white uppercase tracking-wider outline-none transition"
                />
              </div>

              {/* Expiry + CVV */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Expiry Date</label>
                  <input
                    id="card-expiry"
                    type="text"
                    inputMode="numeric"
                    placeholder="MM/YY"
                    value={card.expiry}
                    onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                    maxLength={5}
                    className="w-full bg-gray-900 border border-gray-600 focus:border-red-500 rounded-xl px-4 py-3 text-white font-mono outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">CVV</label>
                  <input
                    id="card-cvv"
                    type="password"
                    inputMode="numeric"
                    placeholder="•••"
                    value={card.cvv}
                    onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/, '').slice(0, 4) })}
                    maxLength={4}
                    className="w-full bg-gray-900 border border-gray-600 focus:border-red-500 rounded-xl px-4 py-3 text-white font-mono outline-none transition"
                  />
                </div>
              </div>

              {/* Accepted Cards */}
              <div className="flex items-center gap-2 text-gray-500 text-xs">
                <span>Accepted:</span>
                {['VISA', 'MC', 'AMEX', 'RuPay'].map(c => (
                  <span key={c} className="border border-gray-700 px-2 py-0.5 rounded text-gray-400 font-bold text-[10px]">{c}</span>
                ))}
              </div>

              {/* Error */}
              {cardError && (
                <div className="bg-red-900/30 border border-red-700 text-red-400 rounded-lg px-4 py-2 text-sm flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  {cardError}
                </div>
              )}

              {/* Order Summary mini */}
              <div className="bg-gray-900/60 rounded-xl p-4 border border-gray-700 text-sm space-y-1.5">
                <div className="flex justify-between text-gray-400"><span>Seats {selectedSeats.join(', ')}</span><span>₹{seatTotal}</span></div>
                {foodTotal > 0 && <div className="flex justify-between text-gray-400"><span>Food & Beverages</span><span>₹{foodTotal}</span></div>}
                <div className="border-t border-gray-700 pt-2 flex justify-between font-bold text-base text-white">
                  <span>Total</span><span className="text-green-400">₹{grandTotal}</span>
                </div>
              </div>

              {/* Pay Button */}
              <button
                id="btn-pay-now"
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 disabled:opacity-50 text-white py-4 rounded-xl font-bold text-lg shadow-xl shadow-green-500/20 transition transform hover:-translate-y-0.5"
              >
                {isProcessing
                  ? <><Loader2 className="w-5 h-5 animate-spin" /> Processing…</>
                  : <><ShieldCheck className="w-5 h-5" /> Pay ₹{grandTotal} & Confirm</>
                }
              </button>

              <button
                onClick={() => setStep(2)}
                disabled={isProcessing}
                className="w-full text-gray-400 hover:text-white text-sm py-2 transition disabled:opacity-50"
              >
                ← Back to Food Selection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Bar (Step 1) */}
      {step === 1 && selectedSeats.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 bg-gray-900/95 backdrop-blur-md border-t border-gray-700 p-4 z-50">
          <div className="container mx-auto max-w-5xl flex justify-between items-center">
            <div>
              <div className="text-lg font-bold text-white">{selectedSeats.length} Seat{selectedSeats.length > 1 ? 's' : ''} Selected</div>
              <div className="text-sm text-gray-400">{selectedSeats.join(', ')}</div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs text-gray-400">Subtotal</div>
                <div className="text-xl font-bold text-green-400">₹{seatTotal}</div>
              </div>
              <button
                onClick={async () => {
                  try {
                    const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
                    if (!token) return navigate('/login');
                    
                    setIsProcessing(true);
                    await axios.post('/api/bookings/hold-seats', {
                      showId,
                      seats: selectedSeats
                    }, { headers: { Authorization: `Bearer ${token}` } });
                    
                    setIsProcessing(false);
                    setStep(2);
                  } catch (err) {
                    setIsProcessing(false);
                    setError(err.response?.data?.message || 'Failed to hold seats.');
                  }
                }}
                disabled={isProcessing}
                id="btn-proceed-food"
                className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg transition disabled:opacity-50 flex items-center justify-center min-w-[140px]"
              >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Continue →'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeatSelection;
