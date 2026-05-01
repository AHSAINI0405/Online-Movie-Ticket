import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import {
  LayoutGrid, ListVideo, Pizza, CalendarDays, LogOut, Plus, Trash2,
  X, AlertTriangle, Loader2, Clock, Users, Film, Utensils, Settings, Lock, Eye, Filter, Download
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TheatreDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('screens');

  const [theatre, setTheatre]   = useState(null);
  const [screens, setScreens]   = useState([]);
  const [shows, setShows]       = useState([]);
  const [bookings, setBookings] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [allMovies, setAllMovies] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');

  // Password and Filters
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [bookingFilter, setBookingFilter] = useState({ startDate: '', endDate: '', showId: '' });
  const [showPassword, setShowPassword] = useState(false);

  // Modals
  const [showScreenModal, setShowScreenModal] = useState(false);
  const [showShowModal, setShowShowModal]     = useState(false);
  const [showFoodModal, setShowFoodModal]     = useState(false);

  // Forms
  const [screenForm, setScreenForm] = useState({ name: '', seating_capacity: '', rows: '', cols: '', vip_rows: '2' });
  const [showForm, setShowForm]     = useState({ movie: '', screen: '', date: '', start_time: '', normal_price: '', vip_price: '' });
  const [foodForm, setFoodForm]     = useState({ name: '', category: 'Popcorn', price: '' });

  const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
  const config = { headers: { Authorization: `Bearer ${token}` } };

  // ── Init: load theatre ────────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      if (!user) return;
      try {
        const { data } = await axios.get('/api/theatres/my', config);
        if (data.length > 0) {
          setTheatre(data[0]);
        }
        const { data: mv } = await axios.get('/api/movies');
        setAllMovies(mv);
      } catch (err) {
        setError('Failed to load theatre data');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [user]);

  // ── Load tab data when theatre loaded or tab changes ──────────────────
  useEffect(() => {
    if (!theatre) return;
    if (activeTab === 'screens') fetchScreens();
    if (activeTab === 'shows') fetchShows();
    if (activeTab === 'bookings') fetchBookings();
    if (activeTab === 'food') fetchFood();
  }, [theatre, activeTab]);

  const fetchScreens = async () => {
    try {
      const { data } = await axios.get(`/api/theatres/${theatre._id}/screens`);
      setScreens(data);
    } catch { setError('Failed to load screens'); }
  };

  const fetchShows = async () => {
    try {
      const { data } = await axios.get(`/api/theatres/${theatre._id}/shows`);
      setShows(data);
    } catch { setError('Failed to load shows'); }
  };

  const fetchBookings = async () => {
    try {
      const { startDate, endDate, showId } = bookingFilter;
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      if (showId) params.append('showId', showId);

      const { data } = await axios.get(`/api/theatres/${theatre._id}/bookings?${params.toString()}`, config);
      setBookings(data);
    } catch { setError('Failed to load bookings'); }
  };

  const fetchFood = async () => {
    try {
      const { data } = await axios.get(`/api/food?theatreId=${theatre._id}`);
      setFoodItems(data);
    } catch { setError('Failed to load food items'); }
  };

  // ── Screen operations ─────────────────────────────────────────────────
  const handleAddScreen = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/api/theatres/${theatre._id}/screens`, {
        name: screenForm.name,
        seating_capacity: Number(screenForm.seating_capacity),
        layout: { rows: Number(screenForm.rows), cols: Number(screenForm.cols), vip_rows: Number(screenForm.vip_rows) }
      }, config);
      setShowScreenModal(false);
      setScreenForm({ name: '', seating_capacity: '', rows: '', cols: '', vip_rows: '2' });
      fetchScreens();
    } catch (err) { alert(err.response?.data?.message || 'Failed to add screen'); }
  };

  const handleDeleteScreen = async (screenId) => {
    if (!window.confirm('Delete this screen?')) return;
    try {
      await axios.delete(`/api/theatres/${theatre._id}/screens/${screenId}`, config);
      setScreens(prev => prev.filter(s => s._id !== screenId));
    } catch { alert('Failed to delete screen'); }
  };

  // ── Show operations ───────────────────────────────────────────────────
  const handleAddShow = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/theatres/shows', {
        movie: showForm.movie,
        screen: showForm.screen,
        date: showForm.date,
        start_time: showForm.start_time,
        prices: { normal: Number(showForm.normal_price), vip: Number(showForm.vip_price) }
      }, config);
      setShowShowModal(false);
      setShowForm({ movie: '', screen: '', date: '', start_time: '', normal_price: '', vip_price: '' });
      fetchShows();
    } catch (err) { alert(err.response?.data?.message || 'Failed to add show'); }
  };

  const handleDeleteShow = async (showId) => {
    if (!window.confirm('Cancel this show?')) return;
    try {
      await axios.delete(`/api/theatres/shows/${showId}`, config);
      setShows(prev => prev.filter(s => s._id !== showId));
    } catch { alert('Failed to delete show'); }
  };

  // ── Food operations ───────────────────────────────────────────────────
  const handleAddFood = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/food', { ...foodForm, theatre: theatre._id, price: Number(foodForm.price) }, config);
      setShowFoodModal(false);
      setFoodForm({ name: '', category: 'Popcorn', price: '' });
      fetchFood();
    } catch (err) { alert(err.response?.data?.message || 'Failed to add food item'); }
  };

  const handleDeleteFood = async (id) => {
    try {
      await axios.delete(`/api/food/${id}`, config);
      setFoodItems(prev => prev.filter(f => f._id !== id));
    } catch { alert('Failed to delete food item'); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    try {
      setLoading(true);
      await axios.put('/api/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      }, config);
      setSuccess('Password changed successfully');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  if (!user || user.role !== 'theatre') {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-center">
        <div>
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-300">Theatre Access Only</h2>
          <p className="text-gray-500 mt-2">Login with theatre credentials.</p>
        </div>
      </div>
    );
  }

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="animate-spin w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full" /></div>;

  if (!theatre) return (
    <div className="text-center py-20 text-gray-400">
      <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-yellow-500" />
      <p className="text-xl font-bold">No theatre assigned to your account</p>
      <p className="text-gray-500 mt-2">Contact the admin to create a theatre for you.</p>
    </div>
  );

  const tabs = [
    { id: 'screens',  icon: <LayoutGrid className="w-5 h-5" />,   label: 'Screens' },
    { id: 'shows',    icon: <ListVideo className="w-5 h-5" />,     label: 'Shows' },
    { id: 'bookings', icon: <CalendarDays className="w-5 h-5" />,  label: 'Bookings' },
    { id: 'food',     icon: <Pizza className="w-5 h-5" />,         label: 'F&B Menu' },
    { id: 'settings', icon: <Settings className="w-5 h-5" />,      label: 'Settings' },
  ];

  const categoryEmoji = { Popcorn: '🍿', Beverages: '🥤', Snacks: '🌮', Combos: '🎁' };

  return (
    <div className="flex flex-col md:flex-row min-h-[80vh] gap-6 bg-gray-900 text-white rounded-2xl p-4">
      {/* Sidebar */}
      <div className="w-full md:w-60 bg-gray-800 rounded-xl p-5 flex flex-col gap-2 border border-gray-700">
        <div className="mb-5 pb-4 border-b border-gray-700">
          <p className="font-bold text-red-400 text-sm mb-0.5">🎬 {theatre.name}</p>
          <p className="text-xs text-gray-400">{theatre.city}</p>
          <p className="text-xs text-green-400 mt-1">● Approved</p>
        </div>
        {tabs.map(tab => (
          <button
            key={tab.id}
            id={`theatre-tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-all text-sm ${
              activeTab === tab.id ? 'bg-red-600 text-white shadow-lg' : 'hover:bg-gray-700 text-gray-400'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
        <div className="mt-auto pt-4 border-t border-gray-700">
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 text-gray-400 hover:text-white hover:bg-gray-700 w-full rounded-lg text-sm transition">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-gray-800 rounded-xl p-6 border border-gray-700 min-h-[70vh]">
        {error && (
          <div className="mb-4 bg-red-900/30 border border-red-700 text-red-400 p-3 rounded-lg text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />{error}<button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
          </div>
        )}
        {success && (
          <div className="mb-4 bg-green-900/30 border border-green-700 text-green-400 p-3 rounded-lg text-sm flex items-center gap-2">
            <Clock className="w-4 h-4" />{success}<button onClick={() => setSuccess('')} className="ml-auto"><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* ── SCREENS TAB ── */}
        {activeTab === 'screens' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Screens <span className="text-sm text-gray-400 font-normal ml-2">({screens.length})</span></h2>
              <button id="add-screen-btn" onClick={() => setShowScreenModal(true)} className="flex items-center gap-2 bg-green-700 hover:bg-green-600 text-white px-4 py-2 rounded-xl font-semibold text-sm transition">
                <Plus className="w-4 h-4" /> Add Screen
              </button>
            </div>
            <div className="space-y-3">
              {screens.map(screen => (
                <div key={screen._id} className="bg-gray-700/50 border border-gray-600 p-5 rounded-xl flex justify-between items-start group hover:border-gray-500 transition">
                  <div>
                    <h4 className="font-bold text-lg text-white">{screen.name}</h4>
                    <p className="text-sm text-gray-400 mt-1">
                      {screen.layout.rows} rows × {screen.layout.cols} cols ·
                      <span className="text-orange-400"> {screen.layout.vip_rows} VIP rows</span> ·
                      <span className="text-green-400"> {screen.seating_capacity} seats</span>
                    </p>
                  </div>
                  <button onClick={() => handleDeleteScreen(screen._id)} className="text-gray-600 hover:text-red-400 transition opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {screens.length === 0 && <EmptyState icon={<LayoutGrid />} text="No screens yet. Add your first screen!" />}
            </div>
          </div>
        )}

        {/* ── SHOWS TAB ── */}
        {activeTab === 'shows' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Shows <span className="text-sm text-gray-400 font-normal ml-2">({shows.length})</span></h2>
              <button id="add-show-btn" onClick={() => setShowShowModal(true)} className="flex items-center gap-2 bg-green-700 hover:bg-green-600 text-white px-4 py-2 rounded-xl font-semibold text-sm transition">
                <Plus className="w-4 h-4" /> Schedule Show
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-700 text-gray-400 text-xs uppercase">
                  <tr>
                    {['Movie', 'Screen', 'Date', 'Time', 'Normal', 'VIP', 'Booked', ''].map(h => (
                      <th key={h} className="px-4 py-3 first:rounded-tl-lg last:rounded-tr-lg">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shows.map(show => (
                    <tr key={show._id} className="border-b border-gray-700 hover:bg-gray-700/30 transition">
                      <td className="px-4 py-3 font-semibold text-white">{show.movie?.title}</td>
                      <td className="px-4 py-3 text-gray-300">{show.screen?.name}</td>
                      <td className="px-4 py-3 text-gray-300">{new Date(show.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                      <td className="px-4 py-3 text-orange-400 font-bold">{show.start_time}</td>
                      <td className="px-4 py-3 text-gray-300">₹{show.prices?.normal}</td>
                      <td className="px-4 py-3 text-gray-300">₹{show.prices?.vip}</td>
                      <td className="px-4 py-3 text-gray-400">{show.booked_seats?.length || 0}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleDeleteShow(show._id)} className="text-red-500 hover:text-red-400 font-semibold text-xs">Cancel</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {shows.length === 0 && <EmptyState icon={<ListVideo />} text="No shows scheduled." />}
            </div>
          </div>
        )}

        {/* ── BOOKINGS TAB ── */}
        {activeTab === 'bookings' && (
          <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
              <h2 className="text-2xl font-bold">Bookings <span className="text-sm text-gray-400 font-normal ml-2">({bookings.length})</span></h2>
              
              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <input 
                  type="date" 
                  className={`${inputCls} !w-auto`} 
                  value={bookingFilter.startDate} 
                  onChange={e => setBookingFilter({...bookingFilter, startDate: e.target.value})} 
                />
                <span className="self-center text-gray-500">to</span>
                <input 
                  type="date" 
                  className={`${inputCls} !w-auto`} 
                  value={bookingFilter.endDate} 
                  onChange={e => setBookingFilter({...bookingFilter, endDate: e.target.value})} 
                />
                <select 
                  className={`${inputCls} !w-auto`}
                  value={bookingFilter.showId}
                  onChange={e => setBookingFilter({...bookingFilter, showId: e.target.value})}
                >
                  <option value="">All Shows</option>
                  {shows.map(s => (
                    <option key={s._id} value={s._id}>{s.movie?.title} - {s.start_time}</option>
                  ))}
                </select>
                <button 
                  onClick={fetchBookings}
                  className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition"
                >
                  <Filter className="w-4 h-4" />
                </button>
              </div>
            </div>

            {bookings.length === 0 ? (
              <EmptyState icon={<CalendarDays />} text="No bookings found for the selected criteria." />
            ) : (
              <div className="space-y-4">
                {bookings.map(b => (
                  <div key={b._id} className="bg-gray-700/40 border border-gray-600/50 p-5 rounded-2xl hover:border-gray-500 transition-all duration-300">
                    <div className="flex justify-between items-start gap-4 flex-wrap">
                      <div className="flex gap-4">
                        <div className="w-12 h-16 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                          {b.show?.movie?.poster_url ? (
                            <img src={b.show.movie.poster_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-600"><Film /></div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-lg text-white leading-tight">{b.show?.movie?.title}</p>
                          <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
                            <span className="bg-gray-800 px-2 py-0.5 rounded text-xs text-gray-300">{b.show?.screen?.name}</span>
                            <span className="text-orange-400 font-medium">{b.show?.start_time}</span>
                            <span className="text-gray-600">|</span>
                            <span>{new Date(b.show?.date).toLocaleDateString()}</span>
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-green-400">₹{b.total_price}</p>
                        <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Paid via Razorpay</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-600/30 flex flex-col md:flex-row justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center gap-1">
                          <Users className="w-3 h-3" /> Seats ({b.seats?.length})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {b.seats?.map(s => (
                            <span key={s} className="bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] px-2 py-1 rounded-md font-bold">{s}</span>
                          ))}
                        </div>
                      </div>

                      {b.food_items?.length > 0 && (
                        <div className="flex-1">
                          <p className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center gap-1">
                            <Pizza className="w-3 h-3" /> Food Orders
                          </p>
                          <div className="space-y-1">
                            {b.food_items.map((fi, idx) => (
                              <div key={idx} className="flex justify-between text-xs text-gray-300 bg-gray-800/50 px-2 py-1 rounded border border-gray-700/50">
                                <span>{fi.item?.name} x {fi.quantity}</span>
                                <span className="text-green-500">₹{fi.item?.price * fi.quantity}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex-1 md:text-right">
                        <p className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center md:justify-end gap-1">
                          👤 Customer Info
                        </p>
                        <p className="text-sm font-semibold text-gray-200">{b.user?.name || b.customer_name || 'Guest'}</p>
                        <p className="text-xs text-gray-500">{b.user?.email || b.customer_phone}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── SETTINGS TAB ── */}
        {activeTab === 'settings' && (
          <div className="max-w-xl mx-auto">
            <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
              <Settings className="w-6 h-6 text-gray-400" /> Account Settings
            </h2>

            <div className="bg-gray-700/30 border border-gray-600/50 rounded-2xl p-8">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Lock className="w-5 h-5 text-red-500" /> Change Password
              </h3>
              
              <form onSubmit={handleChangePassword} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Current Password</label>
                  <div className="relative">
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      required 
                      className={`${inputCls} !py-3 !px-4`}
                      value={passwordForm.currentPassword}
                      onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                    >
                      {showPassword ? <X className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">New Password</label>
                    <input 
                      type="password" 
                      required 
                      className={`${inputCls} !py-3 !px-4`}
                      value={passwordForm.newPassword}
                      onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Confirm New Password</label>
                    <input 
                      type="password" 
                      required 
                      className={`${inputCls} !py-3 !px-4`}
                      value={passwordForm.confirmPassword}
                      onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-red-600/20 transition-all active:scale-95 disabled:opacity-50"
                >
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
            
            <div className="mt-8 p-6 border border-dashed border-gray-700 rounded-2xl">
              <h4 className="text-sm font-bold text-gray-400 mb-2 uppercase">Theatre Details</h4>
              <p className="text-xl font-bold text-white">{theatre.name}</p>
              <p className="text-sm text-gray-500">{theatre.address}, {theatre.city}</p>
              <div className="mt-4 flex gap-2">
                <span className="bg-green-500/10 text-green-500 text-[10px] font-bold px-2 py-1 rounded border border-green-500/20 uppercase">Approved</span>
                <span className="bg-blue-500/10 text-blue-500 text-[10px] font-bold px-2 py-1 rounded border border-blue-500/20 uppercase">{theatre.owner?.email}</span>
              </div>
            </div>
          </div>
        )}

        {/* ── FOOD TAB ── */}
        {activeTab === 'food' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">F&B Menu <span className="text-sm text-gray-400 font-normal ml-2">({foodItems.length} items)</span></h2>
              <button id="add-food-btn" onClick={() => setShowFoodModal(true)} className="flex items-center gap-2 bg-green-700 hover:bg-green-600 text-white px-4 py-2 rounded-xl font-semibold text-sm transition">
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {foodItems.map(item => (
                <div key={item._id} className="flex items-center justify-between border border-gray-600 hover:border-gray-500 p-4 rounded-xl group transition">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-gray-900 rounded-lg flex items-center justify-center text-2xl">{categoryEmoji[item.category] || '🍽'}</div>
                    <div>
                      <p className="font-bold text-white">{item.name}</p>
                      <p className="text-xs text-gray-400">{item.category}</p>
                      <p className="text-green-400 font-bold text-sm">₹{item.price}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDeleteFood(item._id)} className="text-gray-600 hover:text-red-400 transition opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {foodItems.length === 0 && <EmptyState icon={<Pizza />} text="No food items. Add your menu!" />}
            </div>
          </div>
        )}
      </div>

      {/* ── Add Screen Modal ── */}
      {showScreenModal && (
        <ModalOverlay onClose={() => setShowScreenModal(false)}>
          <h3 className="text-xl font-bold mb-5">Add New Screen</h3>
          <form onSubmit={handleAddScreen} className="space-y-4">
            <FormRow label="Screen Name"><input required className={inputCls} value={screenForm.name} onChange={e => setScreenForm({...screenForm, name: e.target.value})} placeholder="Screen 1 (IMAX)" /></FormRow>
            <FormRow label="Total Seats"><input required type="number" className={inputCls} value={screenForm.seating_capacity} onChange={e => setScreenForm({...screenForm, seating_capacity: e.target.value})} placeholder="150" /></FormRow>
            <div className="grid grid-cols-3 gap-3">
              <FormRow label="Rows"><input required type="number" className={inputCls} value={screenForm.rows} onChange={e => setScreenForm({...screenForm, rows: e.target.value})} placeholder="10" /></FormRow>
              <FormRow label="Cols"><input required type="number" className={inputCls} value={screenForm.cols} onChange={e => setScreenForm({...screenForm, cols: e.target.value})} placeholder="15" /></FormRow>
              <FormRow label="VIP Rows"><input required type="number" className={inputCls} value={screenForm.vip_rows} onChange={e => setScreenForm({...screenForm, vip_rows: e.target.value})} placeholder="2" /></FormRow>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-bold transition">Add</button>
              <button type="button" onClick={() => setShowScreenModal(false)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-2.5 rounded-xl font-semibold transition">Cancel</button>
            </div>
          </form>
        </ModalOverlay>
      )}

      {/* ── Add Show Modal ── */}
      {showShowModal && (
        <ModalOverlay onClose={() => setShowShowModal(false)}>
          <h3 className="text-xl font-bold mb-5">Schedule New Show</h3>
          <form onSubmit={handleAddShow} className="space-y-4">
            <FormRow label="Movie">
              <select required className={inputCls} value={showForm.movie} onChange={e => setShowForm({...showForm, movie: e.target.value})}>
                <option value="">Select a movie…</option>
                {allMovies.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
              </select>
            </FormRow>
            <FormRow label="Screen">
              <select required className={inputCls} value={showForm.screen} onChange={e => setShowForm({...showForm, screen: e.target.value})}>
                <option value="">Select a screen…</option>
                {screens.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </FormRow>
            <div className="grid grid-cols-2 gap-3">
              <FormRow label="Date"><input required type="date" className={inputCls} value={showForm.date} onChange={e => setShowForm({...showForm, date: e.target.value})} /></FormRow>
              <FormRow label="Start Time"><input required className={inputCls} value={showForm.start_time} onChange={e => setShowForm({...showForm, start_time: e.target.value})} placeholder="10:30 AM" /></FormRow>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormRow label="Normal Price (₹)"><input required type="number" className={inputCls} value={showForm.normal_price} onChange={e => setShowForm({...showForm, normal_price: e.target.value})} placeholder="200" /></FormRow>
              <FormRow label="VIP Price (₹)"><input required type="number" className={inputCls} value={showForm.vip_price} onChange={e => setShowForm({...showForm, vip_price: e.target.value})} placeholder="400" /></FormRow>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-bold transition">Schedule</button>
              <button type="button" onClick={() => setShowShowModal(false)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-2.5 rounded-xl font-semibold transition">Cancel</button>
            </div>
          </form>
        </ModalOverlay>
      )}

      {/* ── Add Food Modal ── */}
      {showFoodModal && (
        <ModalOverlay onClose={() => setShowFoodModal(false)}>
          <h3 className="text-xl font-bold mb-5">Add Food Item</h3>
          <form onSubmit={handleAddFood} className="space-y-4">
            <FormRow label="Item Name"><input required className={inputCls} value={foodForm.name} onChange={e => setFoodForm({...foodForm, name: e.target.value})} placeholder="Large Popcorn" /></FormRow>
            <FormRow label="Category">
              <select className={inputCls} value={foodForm.category} onChange={e => setFoodForm({...foodForm, category: e.target.value})}>
                {['Popcorn', 'Beverages', 'Snacks', 'Combos'].map(c => <option key={c}>{c}</option>)}
              </select>
            </FormRow>
            <FormRow label="Price (₹)"><input required type="number" className={inputCls} value={foodForm.price} onChange={e => setFoodForm({...foodForm, price: e.target.value})} placeholder="250" /></FormRow>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-bold transition">Add Item</button>
              <button type="button" onClick={() => setShowFoodModal(false)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-2.5 rounded-xl font-semibold transition">Cancel</button>
            </div>
          </form>
        </ModalOverlay>
      )}
    </div>
  );
};

// ── Shared Sub-components ────────────────────────────────────────────────────
const inputCls = 'w-full bg-gray-900 border border-gray-600 focus:border-red-500 rounded-lg px-3 py-2 text-white text-sm outline-none transition';

const FormRow = ({ label, children }) => (
  <div>
    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{label}</label>
    {children}
  </div>
);

const ModalOverlay = ({ children, onClose }) => (
  <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
    <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
      <button onClick={onClose} className="float-right text-gray-400 hover:text-white mb-2"><X className="w-5 h-5" /></button>
      {children}
    </div>
  </div>
);

const EmptyState = ({ icon, text }) => (
  <div className="py-16 text-center text-gray-500 flex flex-col items-center gap-3 col-span-2">
    <div className="w-12 h-12 opacity-20">{icon}</div>
    <p>{text}</p>
  </div>
);

export default TheatreDashboard;
