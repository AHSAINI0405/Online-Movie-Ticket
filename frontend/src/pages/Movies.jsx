import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle, Star, Search, Filter } from 'lucide-react';
import axios from 'axios';

const Movies = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const { data } = await axios.get('/api/movies');
        setMovies(data);
      } catch (error) {
        console.error('Error fetching movies', error);
      }
      setLoading(false);
    };
    fetchMovies();
  }, []);

  const filteredMovies = filter === 'All' 
    ? movies 
    : movies.filter(m => m.status === filter);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 animate-pulse">
        <div className="h-12 bg-gray-800 w-64 mb-12 rounded-xl"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
            <div key={i} className="flex flex-col gap-4">
              <div className="aspect-[2/3] bg-gray-800 rounded-2xl"></div>
              <div className="h-5 bg-gray-800 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div>
          <h1 className="text-5xl font-black text-white mb-2">Explore <span className="text-red-600">Movies</span></h1>
          <p className="text-gray-400 font-medium">Discover the latest blockbusters and upcoming hits</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex bg-gray-800/50 p-1 rounded-xl border border-gray-700">
            {['All', 'Now Showing', 'Coming Soon'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  filter === f ? 'bg-red-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredMovies.length === 0 ? (
        <div className="text-center py-20 bg-gray-800/20 rounded-3xl border border-dashed border-gray-700">
          <p className="text-gray-500 text-xl font-medium">No movies found in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-8 gap-y-12">
          {filteredMovies.map((movie) => (
            <Link to={`/movie/${movie._id}`} key={movie._id} className="group flex flex-col gap-4">
              <div className="relative aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl transition-transform duration-500 group-hover:-translate-y-2 group-hover:shadow-red-600/20">
                <img 
                  src={movie.poster_url} 
                  alt={movie.title} 
                  className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                  <div className="bg-red-600 p-4 rounded-full shadow-2xl">
                    <PlayCircle className="w-10 h-10 text-white fill-current" />
                  </div>
                </div>

                <div className="absolute top-4 left-4 flex flex-col gap-2 z-20">
                  <span className="bg-black/40 backdrop-blur-md text-[10px] font-black px-2 py-1 rounded text-white uppercase tracking-tighter border border-white/10">
                    {movie.language}
                  </span>
                </div>

                {movie.status === 'Now Showing' && (
                  <div className="absolute top-4 right-4 bg-red-600 text-[10px] uppercase font-black px-2 py-1 rounded-md text-white tracking-widest shadow-xl z-20">
                    Live
                  </div>
                )}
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
          ))}
        </div>
      )}
    </div>
  );
};

export default Movies;
