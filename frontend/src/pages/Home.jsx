import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle, Star, Ticket, Zap, ShieldCheck, ChevronRight, TrendingUp, Calendar } from 'lucide-react';
import axios from 'axios';

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const { data } = await axios.get('/api/movies');
        if (data.length === 0) {
           setMovies([
            { _id: '1', title: 'Avengers: Endgame', genre: 'Action, Sci-Fi', language: 'English', rating: 'U/A', trending: true, status: 'Now Showing', poster_url: 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=500&h=750&fit=crop' },
            { _id: '2', title: 'Inception', genre: 'Sci-Fi, Thriller', language: 'English', rating: 'U/A', trending: false, status: 'Now Showing', poster_url: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500&h=750&fit=crop'},
            { _id: '3', title: 'Dune: Part Two', genre: 'Sci-Fi, Adventure', language: 'English', rating: 'U/A', trending: true, status: 'Coming Soon', poster_url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=500&h=750&fit=crop'}
           ]);
        } else {
           setMovies(data);
        }
      } catch (error) {
        console.error('Error fetching movies', error);
      }
      setLoading(false);
    };
    fetchMovies();
  }, []);

  if (loading) {
    return (
      <div className="space-y-12 animate-pulse pb-20">
        <div className="h-[75vh] bg-gray-800 rounded-3xl w-full"></div>
        <section className="container mx-auto px-4">
          <div className="h-10 bg-gray-800 w-64 mb-8 rounded-lg"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex flex-col gap-4">
                <div className="aspect-[2/3] bg-gray-800 rounded-2xl"></div>
                <div className="h-5 bg-gray-800 rounded w-3/4"></div>
                <div className="h-4 bg-gray-800 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const trendingMovies = movies.filter(m => m.trending && m.status === 'Now Showing');
  const nowShowing = movies.filter(m => m.status === 'Now Showing' && !m.trending);
  const comingSoon = movies.filter(m => m.status === 'Coming Soon');

  const renderMovieCard = (movie) => (
    <Link to={`/movie/${movie._id}`} key={movie._id} className="group relative flex flex-col gap-4">
      <div className="relative aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl transition-transform duration-500 group-hover:-translate-y-2 group-hover:shadow-red-600/20">
        <img 
          src={movie.poster_url} 
          alt={movie.title} 
          className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
        
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
          <div className="bg-red-600 p-4 rounded-full shadow-2xl scale-75 group-hover:scale-100 transition-transform duration-500">
            <PlayCircle className="w-10 h-10 text-white fill-current" />
          </div>
        </div>

        <div className="absolute top-4 left-4 flex flex-col gap-2 z-20">
          <span className="bg-black/40 backdrop-blur-md text-[10px] font-black px-2 py-1 rounded text-white uppercase tracking-tighter border border-white/10">
            {movie.language}
          </span>
          {movie.rating && (
            <span className="bg-white/90 backdrop-blur-md text-[10px] font-black px-2 py-1 rounded text-black uppercase tracking-tighter self-start">
              {movie.rating}
            </span>
          )}
        </div>

        {movie.trending && (
          <div className="absolute top-4 right-4 bg-red-600 text-[10px] uppercase font-black px-2 py-1 rounded-md text-white tracking-widest shadow-xl animate-pulse z-20">
            Live
          </div>
        )}

        <div className="absolute bottom-4 left-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
           <button className="w-full bg-white text-black py-2 rounded-lg font-bold text-sm shadow-xl">Book Now</button>
        </div>
      </div>
      
      <div className="px-1">
        <h3 className="font-black text-lg truncate text-gray-100 group-hover:text-red-500 transition-colors duration-300">{movie.title}</h3>
        <div className="flex items-center gap-2 mt-1">
          <p className="text-xs text-gray-400 font-medium truncate flex-1">{movie.genre}</p>
          <div className="flex items-center gap-1 bg-yellow-500/10 px-1.5 py-0.5 rounded">
            <Star className="w-3 h-3 text-yellow-500 fill-current" />
            <span className="text-[10px] font-bold text-yellow-500">8.9</span>
          </div>
        </div>
      </div>
    </Link>
  );

  return (
    <div className="pb-20 space-y-20">
      {/* Cinematic Hero Section */}
      <section className="relative h-[85vh] -mt-8 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-10 bg-gradient-to-r from-black via-black/40 to-transparent" />
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />
        
        <img 
          src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1600&h=900&fit=crop" 
          alt="Cinema background" 
          className="absolute inset-0 w-full h-full object-cover scale-105 animate-slow-zoom"
        />

        <div className="container mx-auto px-6 relative z-20">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 bg-red-600/20 border border-red-600/30 px-4 py-2 rounded-full backdrop-blur-md">
              <TrendingUp className="w-4 h-4 text-red-500" />
              <span className="text-xs font-black text-red-500 uppercase tracking-widest">Now Trending in Cinemas</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black text-white leading-none tracking-tighter">
              CINE<span className="text-red-600">TICK</span> <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500">EXPERIENCE.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-400 max-w-xl leading-relaxed">
              Elevate your movie nights with premium seating, IMAX sound, and gourmet dining. Book tickets seamlessly for the latest blockbusters.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <Link to="/movies" className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-2xl font-black text-lg shadow-2xl shadow-red-600/40 transition-all active:scale-95 flex items-center gap-2">
                Browse Movies <ChevronRight className="w-5 h-5" />
              </Link>
              <button className="bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-xl px-8 py-4 rounded-2xl font-black text-lg transition-all active:scale-95">
                View Theatres
              </button>
            </div>
          </div>
        </div>

        {/* Floating Stats */}
        <div className="absolute bottom-12 right-12 z-20 hidden lg:flex gap-8">
           <div className="text-right">
              <p className="text-4xl font-black text-white">50+</p>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Cities</p>
           </div>
           <div className="text-right">
              <p className="text-4xl font-black text-white">120k</p>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Users</p>
           </div>
        </div>
      </section>

      {/* Trust & Features */}
      <section className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-10 bg-gray-800/30 border border-gray-700/50 rounded-3xl backdrop-blur-sm">
          <div className="flex items-center gap-6 group">
            <div className="bg-red-600/10 p-5 rounded-2xl border border-red-600/20 group-hover:bg-red-600 transition-colors duration-500">
              <Ticket className="w-8 h-8 text-red-600 group-hover:text-white" />
            </div>
            <div>
              <h4 className="text-xl font-black text-white">E-Ticket Only</h4>
              <p className="text-sm text-gray-500 font-medium">Skip the long queues</p>
            </div>
          </div>
          <div className="flex items-center gap-6 group">
            <div className="bg-orange-600/10 p-5 rounded-2xl border border-orange-600/20 group-hover:bg-orange-600 transition-colors duration-500">
              <Zap className="w-8 h-8 text-orange-600 group-hover:text-white" />
            </div>
            <div>
              <h4 className="text-xl font-black text-white">Instant Booking</h4>
              <p className="text-sm text-gray-500 font-medium">Get seats in seconds</p>
            </div>
          </div>
          <div className="flex items-center gap-6 group">
            <div className="bg-green-600/10 p-5 rounded-2xl border border-green-600/20 group-hover:bg-green-600 transition-colors duration-500">
              <ShieldCheck className="w-8 h-8 text-green-600 group-hover:text-white" />
            </div>
            <div>
              <h4 className="text-xl font-black text-white">Secure Payments</h4>
              <p className="text-sm text-gray-500 font-medium">Verified by Razorpay</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Movies */}
      {trendingMovies.length > 0 && (
        <section className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-10">
            <div>
              <p className="text-red-500 font-black text-xs uppercase tracking-[0.3em] mb-2">Editor's Choice</p>
              <h2 className="text-4xl md:text-5xl font-black text-white flex items-center gap-4">
                Trending Now <span className="text-3xl">🔥</span>
              </h2>
            </div>
            <Link to="/movies" className="text-gray-400 hover:text-white font-bold flex items-center gap-1 text-sm group">
              See All <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {trendingMovies.map(renderMovieCard)}
          </div>
        </section>
      )}

      {/* Now Showing */}
      {nowShowing.length > 0 && (
        <section className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-10">
             <div>
              <p className="text-gray-500 font-black text-xs uppercase tracking-[0.3em] mb-2">Available Daily</p>
              <h2 className="text-4xl font-black text-white">Now Showing</h2>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {nowShowing.map(renderMovieCard)}
          </div>
        </section>
      )}

      {/* Premium Banner */}
      <section className="container mx-auto px-6">
         <div className="relative h-[400px] rounded-[40px] overflow-hidden group">
            <img src="https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1600&h=600&fit=crop" alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-r from-red-600/90 to-transparent z-10" />
            <div className="relative z-20 h-full flex flex-col justify-center px-12 max-w-2xl gap-6">
                <h2 className="text-5xl font-black text-white leading-tight">THE PREMIUM <br />GOLD EXPERIENCE</h2>
                <p className="text-white/80 font-medium">Recliner seats, personalized service, and a curated menu. Experience movies like never before.</p>
                <button className="bg-white text-red-600 px-8 py-3 rounded-xl font-black w-fit shadow-2xl hover:bg-gray-100 transition-colors">Learn More</button>
            </div>
         </div>
      </section>

      {/* Coming Soon */}
      {comingSoon.length > 0 && (
        <section className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-10">
            <div>
              <p className="text-gray-600 font-black text-xs uppercase tracking-[0.3em] mb-2">Stay Tuned</p>
              <h2 className="text-4xl font-black text-gray-300">Coming Soon</h2>
            </div>
            <div className="flex items-center gap-2 text-gray-500">
               <Calendar className="w-5 h-5" />
               <span className="text-sm font-bold">New arrivals every Friday</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 opacity-60 filter grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
            {comingSoon.map(renderMovieCard)}
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
