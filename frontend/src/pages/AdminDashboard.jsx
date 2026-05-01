import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import {
  Film, Building2, TrendingUp, Plus, Trash2, CheckCircle, XCircle,
  X, Loader2, Users, BarChart3, AlertTriangle, Eye
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('movies');
  const [movies, setMovies]       = useState([]);
  const [theatres, setTheatres]   = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');

  // Movie modal
  const [showMovieModal, setShowMovieModal] = useState(false);
  const [movieForm, setMovieForm] = useState({
    title: '', description: '', language: '', genre: '', duration: '',
    release_date: '', poster_url: '', trailer_url: '', cast: '', rating: 'U/A'
  });

  // Theatre modal
  const [showTheatreModal, setShowTheatreModal] = useState(false);
  const [theatreForm, setTheatreForm] = useState({ name: '', city: '', address: '', ownerEmail: '' });
  const [theatreMsg, setTheatreMsg] = useState('');

  const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
  const config = { headers: { Authorization: `Bearer ${token}` } };

  // ── Fetchers ──────────────────────────────────────────────────────────
  const fetchMovies = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/movies');
      setMovies(data);
    } catch { setError('Failed to load movies'); }
    finally { setLoading(false); }
  };

  const fetchTheatres = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/theatres/all', config);
      setTheatres(data);
    } catch { setError('Failed to load theatres'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (activeTab === 'movies') fetchMovies();
    if (activeTab === 'theatres') fetchTheatres();
  }, [activeTab]);

  // ── Movie operations ──────────────────────────────────────────────────
  const handleAddMovie = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/movies', movieForm, config);
      setShowMovieModal(false);
      setMovieForm({ title: '', description: '', language: '', genre: '', duration: '', release_date: '', poster_url: '', trailer_url: '', cast: '', rating: 'U/A' });
      fetchMovies();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add movie');
    }
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm('Delete this movie?')) return;
    try {
      await axios.delete(`/api/movies/${id}`, config);
      setMovies(prev => prev.filter(m => m._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete movie');
    }
  };

  // ── Theatre operations ────────────────────────────────────────────────
  const handleAddTheatre = async (e) => {
    e.preventDefault();
    setTheatreMsg('');
    try {
      const { data } = await axios.post('/api/theatres/admin-create', theatreForm, config);
      setTheatreMsg(`✅ Theatre created! ${data.owner.name} (${data.owner.email}) can now log in to the Theatre Panel.`);
      setTheatreForm({ name: '', city: '', address: '', ownerEmail: '' });
      fetchTheatres();
    } catch (err) {
      setTheatreMsg(`❌ ${err.response?.data?.message || 'Failed to create theatre'}`);
    }
  };

  const handleApprove = async (id) => {
    try {
      const { data } = await axios.patch(`/api/theatres/${id}/approve`, {}, config);
      setTheatres(prev => prev.map(t => t._id === id ? data : t));
    } catch (err) { alert('Failed to approve'); }
  };

  const handleDeleteTheatre = async (id) => {
    if (!window.confirm('Delete this theatre?')) return;
    try {
      await axios.delete(`/api/theatres/${id}`, config);
      setTheatres(prev => prev.filter(t => t._id !== id));
    } catch { alert('Failed to delete theatre'); }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-center">
        <div>
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-300">Admin Access Only</h2>
          <p className="text-gray-500 mt-2">Login with admin credentials to access this panel.</p>
        </div>
      </div>
    );
  }

  const sidebarItems = [
    { id: 'movies', icon: <Film className="w-5 h-5" />, label: 'Movies', color: 'orange' },
    { id: 'theatres', icon: <Building2 className="w-5 h-5" />, label: 'Theatres', color: 'orange' },
    { id: 'analytics', icon: <TrendingUp className="w-5 h-5" />, label: 'Analytics', color: 'orange' },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-[80vh] gap-6 bg-gray-900 text-white rounded-2xl p-4">
      {/* Sidebar */}
      <div className="w-full md:w-60 bg-gray-800 rounded-xl p-5 flex flex-col gap-2 border border-gray-700">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-700">
          <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center font-bold text-orange-400 text-lg border border-orange-700">S</div>
          <div>
            <p className="font-bold text-white text-sm">{user.name}</p>
            <p className="text-xs text-orange-400">Super Admin</p>
          </div>
        </div>
        {sidebarItems.map(item => (
          <button
            key={item.id}
            id={`admin-tab-${item.id}`}
            onClick={() => setActiveTab(item.id)}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-all text-sm ${
              activeTab === item.id ? 'bg-orange-600 text-white shadow-lg' : 'hover:bg-gray-700 text-gray-400'
            }`}
          >
            {item.icon} {item.label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-gray-800 rounded-xl p-6 border border-gray-700 min-h-[70vh]">
        {error && (
          <div className="mb-4 bg-red-900/30 border border-red-700 text-red-400 p-3 rounded-lg text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />{error}
            <button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* ── MOVIES TAB ── */}
        {activeTab === 'movies' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Movie Database <span className="text-sm font-normal text-gray-400 ml-2">({movies.length} movies)</span></h2>
              <button
                id="admin-add-movie-btn"
                onClick={() => setShowMovieModal(true)}
                className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2.5 rounded-xl font-semibold transition shadow-lg text-sm"
              >
                <Plus className="w-4 h-4" /> Add Movie
              </button>
            </div>
            {loading ? <LoadingSpinner /> : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {movies.map(movie => (
                  <div key={movie._id} className="flex gap-3 bg-gray-700/50 border border-gray-600 hover:border-orange-600 p-3 rounded-xl transition group">
                    <img
                      src={movie.poster_url}
                      alt={movie.title}
                      className="w-16 h-24 object-cover rounded-lg flex-shrink-0"
                      onError={e => e.target.style.display='none'}
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-white truncate">{movie.title}</h4>
                      <p className="text-xs text-orange-400 mt-0.5">{movie.genre}</p>
                      <p className="text-xs text-gray-400">{movie.language} · {movie.duration}m · {movie.rating}</p>
                      {movie.cast?.length > 0 && (
                        <p className="text-xs text-gray-500 mt-1 truncate">👤 {movie.cast.slice(0, 2).join(', ')}{movie.cast.length > 2 ? '…' : ''}</p>
                      )}
                      {movie.trailer_url && (
                        <a href={movie.trailer_url} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 mt-1">
                          🎬 Trailer
                        </a>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteMovie(movie._id)}
                      id={`delete-movie-${movie._id}`}
                      className="text-gray-600 hover:text-red-400 transition p-1 flex-shrink-0 opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {movies.length === 0 && <p className="text-gray-500 col-span-2 py-10 text-center">No movies. Add one!</p>}
              </div>
            )}
          </div>
        )}

        {/* ── THEATRES TAB ── */}
        {activeTab === 'theatres' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Theatres <span className="text-sm font-normal text-gray-400 ml-2">({theatres.length})</span></h2>
              <button
                id="admin-add-theatre-btn"
                onClick={() => { setShowTheatreModal(true); setTheatreMsg(''); }}
                className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2.5 rounded-xl font-semibold transition shadow-lg text-sm"
              >
                <Plus className="w-4 h-4" /> Add Theatre
              </button>
            </div>
            {loading ? <LoadingSpinner /> : (
              <div className="space-y-3">
                {theatres.map(theatre => (
                  <div
                    key={theatre._id}
                    className={`bg-gray-700/50 border p-5 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                      theatre.is_approved ? 'border-gray-600 border-l-4 border-l-green-600' : 'border-yellow-700/60 border-l-4 border-l-yellow-500'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-lg text-white">{theatre.name}</h4>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${theatre.is_approved ? 'bg-green-900/40 text-green-400 border border-green-700' : 'bg-yellow-900/40 text-yellow-400 border border-yellow-700'}`}>
                          {theatre.is_approved ? 'Approved' : 'Pending'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400">📍 {theatre.city} · {theatre.address}</p>
                      <p className="text-xs text-gray-500 mt-1">👤 {theatre.owner?.name} ({theatre.owner?.email})</p>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {!theatre.is_approved && (
                        <button
                          onClick={() => handleApprove(theatre._id)}
                          id={`approve-theatre-${theatre._id}`}
                          className="flex items-center gap-1.5 text-sm bg-green-700/30 hover:bg-green-700 text-green-400 hover:text-white border border-green-700 px-3 py-1.5 rounded-lg transition font-semibold"
                        >
                          <CheckCircle className="w-4 h-4" /> Approve
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteTheatre(theatre._id)}
                        id={`delete-theatre-${theatre._id}`}
                        className="flex items-center gap-1.5 text-sm bg-red-900/20 hover:bg-red-700 text-red-400 hover:text-white border border-red-800 px-3 py-1.5 rounded-lg transition font-semibold"
                      >
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
                {theatres.length === 0 && <p className="text-gray-500 py-10 text-center">No theatres yet.</p>}
              </div>
            )}
          </div>
        )}

        {/* ── ANALYTICS TAB ── */}
        {activeTab === 'analytics' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Platform Analytics</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {[
                { label: 'Total Movies', value: movies.length || '—', icon: <Film className="w-5 h-5" />, color: 'orange' },
                { label: 'Total Theatres', value: theatres.length || '—', icon: <Building2 className="w-5 h-5" />, color: 'blue' },
                { label: 'Revenue (Mock)', value: '₹4.2M', icon: <TrendingUp className="w-5 h-5" />, color: 'green' },
              ].map(stat => (
                <div key={stat.label} className="bg-gray-700/50 border border-gray-600 rounded-xl p-5">
                  <div className="flex items-center gap-2 text-gray-400 mb-2 text-sm">{stat.icon} {stat.label}</div>
                  <div className="text-3xl font-extrabold text-white">{stat.value}</div>
                </div>
              ))}
            </div>
            {/* Bar Chart Visual */}
            <div className="bg-gray-700/30 border border-gray-600 rounded-xl p-6">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Weekly Bookings (Demo)</h3>
              <div className="flex items-end gap-3 h-36">
                {[45, 72, 38, 90, 55, 80, 64].map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full bg-orange-500 rounded-t-md transition-all" style={{ height: `${h}%` }} />
                    <span className="text-xs text-gray-500">{['M','T','W','T','F','S','S'][i]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Add Movie Modal ── */}
      {showMovieModal && (
        <ModalOverlay onClose={() => setShowMovieModal(false)}>
          <h3 className="text-xl font-bold mb-5">Add New Movie</h3>
          <form onSubmit={handleAddMovie} className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
            <FormRow label="Title"><input required className={inputCls} value={movieForm.title} onChange={e => setMovieForm({...movieForm, title: e.target.value})} placeholder="Avengers: Endgame" /></FormRow>
            <FormRow label="Description"><textarea required className={`${inputCls} h-20 resize-none`} value={movieForm.description} onChange={e => setMovieForm({...movieForm, description: e.target.value})} placeholder="Movie synopsis…" /></FormRow>
            <div className="grid grid-cols-2 gap-3">
              <FormRow label="Language"><input required className={inputCls} value={movieForm.language} onChange={e => setMovieForm({...movieForm, language: e.target.value})} placeholder="English, Hindi" /></FormRow>
              <FormRow label="Genre"><input required className={inputCls} value={movieForm.genre} onChange={e => setMovieForm({...movieForm, genre: e.target.value})} placeholder="Action, Sci-Fi" /></FormRow>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormRow label="Duration (mins)"><input required type="number" className={inputCls} value={movieForm.duration} onChange={e => setMovieForm({...movieForm, duration: e.target.value})} placeholder="150" /></FormRow>
              <FormRow label="Rating">
                <select className={inputCls} value={movieForm.rating} onChange={e => setMovieForm({...movieForm, rating: e.target.value})}>
                  {['U', 'U/A', 'A', 'S'].map(r => <option key={r}>{r}</option>)}
                </select>
              </FormRow>
            </div>
            <FormRow label="Release Date"><input required type="date" className={inputCls} value={movieForm.release_date} onChange={e => setMovieForm({...movieForm, release_date: e.target.value})} /></FormRow>
            <FormRow label="Poster URL"><input required className={inputCls} value={movieForm.poster_url} onChange={e => setMovieForm({...movieForm, poster_url: e.target.value})} placeholder="https://…" /></FormRow>
            <FormRow label="Trailer URL (YouTube)"><input className={inputCls} value={movieForm.trailer_url} onChange={e => setMovieForm({...movieForm, trailer_url: e.target.value})} placeholder="https://youtube.com/watch?v=…" /></FormRow>
            <FormRow label="Cast (comma-separated)"><input className={inputCls} value={movieForm.cast} onChange={e => setMovieForm({...movieForm, cast: e.target.value})} placeholder="Actor 1, Actor 2, Actor 3" /></FormRow>
            <div className="flex gap-3 pt-2">
              <button type="submit" id="submit-add-movie" className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-2.5 rounded-xl font-bold transition">Add Movie</button>
              <button type="button" onClick={() => setShowMovieModal(false)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-2.5 rounded-xl font-semibold transition">Cancel</button>
            </div>
          </form>
        </ModalOverlay>
      )}

      {/* ── Add Theatre Modal ── */}
      {showTheatreModal && (
        <ModalOverlay onClose={() => setShowTheatreModal(false)}>
          <h3 className="text-xl font-bold mb-5">Add New Theatre</h3>
          <form onSubmit={handleAddTheatre} className="space-y-3">
            <FormRow label="Theatre Name"><input required className={inputCls} value={theatreForm.name} onChange={e => setTheatreForm({...theatreForm, name: e.target.value})} placeholder="PVR: Icon" /></FormRow>
            <FormRow label="City"><input required className={inputCls} value={theatreForm.city} onChange={e => setTheatreForm({...theatreForm, city: e.target.value})} placeholder="Bangalore" /></FormRow>
            <FormRow label="Address"><input required className={inputCls} value={theatreForm.address} onChange={e => setTheatreForm({...theatreForm, address: e.target.value})} placeholder="Full address" /></FormRow>
            <FormRow label="Owner Email (must be registered)">
              <input required type="email" className={inputCls} value={theatreForm.ownerEmail} onChange={e => setTheatreForm({...theatreForm, ownerEmail: e.target.value})} placeholder="owner@theatre.com" />
            </FormRow>
            {theatreMsg && (
              <div className={`text-sm p-3 rounded-xl border ${theatreMsg.startsWith('✅') ? 'bg-green-900/30 border-green-700 text-green-400' : 'bg-red-900/30 border-red-700 text-red-400'}`}>
                {theatreMsg}
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button type="submit" id="submit-add-theatre" className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-2.5 rounded-xl font-bold transition">Create Theatre</button>
              <button type="button" onClick={() => setShowTheatreModal(false)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-2.5 rounded-xl font-semibold transition">Close</button>
            </div>
          </form>
        </ModalOverlay>
      )}
    </div>
  );
};

// ── Shared Sub-components ────────────────────────────────────────────────────
const inputCls = 'w-full bg-gray-900 border border-gray-600 focus:border-orange-500 rounded-lg px-3 py-2 text-white text-sm outline-none transition';

const FormRow = ({ label, children }) => (
  <div>
    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{label}</label>
    {children}
  </div>
);

const ModalOverlay = ({ children, onClose }) => (
  <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
    <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
      <button onClick={onClose} className="float-right text-gray-400 hover:text-white mb-2"><X className="w-5 h-5" /></button>
      {children}
    </div>
  </div>
);

const LoadingSpinner = () => (
  <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full" /></div>
);

export default AdminDashboard;
