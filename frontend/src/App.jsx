import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import MovieDetails from './pages/MovieDetails';
import SeatSelection from './pages/SeatSelection';
import TheatreDashboard from './pages/TheatreDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import MyBookings from './pages/MyBookings';
import BookingSuccess from './pages/BookingSuccess';
import VerifyEmail from './pages/VerifyEmail';
import Movies from './pages/Movies';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-900 text-white flex flex-col">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/"                      element={<Home />} />
            <Route path="/login"                 element={<Login />} />
            <Route path="/signup"                element={<Signup />} />
            <Route path="/movies"                element={<Movies />} />
            <Route path="/verify-email/:token"   element={<VerifyEmail />} />
            <Route path="/movie/:id"             element={<MovieDetails />} />
            <Route path="/book/:showId"          element={<SeatSelection />} />
            <Route path="/my-bookings"           element={<MyBookings />} />
            <Route path="/booking-success/:id"   element={<BookingSuccess />} />
            <Route path="/theatre-admin"         element={<TheatreDashboard />} />
            <Route path="/super-admin"           element={<AdminDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
