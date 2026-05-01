import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await register(name, email, password);
    if (res.success) {
      setSuccess(true);
      setMessage(res.message || 'Registration successful! Please check your email to verify your account.');
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-700">
        <h2 className="text-3xl font-bold mb-6 text-center text-white">Create Account</h2>
        {error && <div className="bg-red-500/20 text-red-500 p-3 rounded mb-4 text-center text-sm">{error}</div>}
        
        {success ? (
          <div className="text-center">
            <div className="bg-green-500/20 text-green-500 p-4 rounded-lg mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <p className="font-semibold">{message}</p>
            </div>
            <Link to="/login" className="text-red-500 hover:underline font-medium">
              Go to Login page
            </Link>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-400 mb-1 text-sm">Full Name</label>
                <input 
                  type="text" 
                  className="w-full bg-gray-900 border border-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-red-500"
                  value={name} onChange={(e) => setName(e.target.value)} required 
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 text-sm">Email Address</label>
                <input 
                  type="email" 
                  className="w-full bg-gray-900 border border-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-red-500"
                  value={email} onChange={(e) => setEmail(e.target.value)} required 
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 text-sm">Password</label>
                <input 
                  type="password" 
                  className="w-full bg-gray-900 border border-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-red-500"
                  value={password} onChange={(e) => setPassword(e.target.value)} required 
                />
              </div>
              <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg shadow-lg transition">
                Sign Up
              </button>
            </form>
            <p className="text-gray-400 mt-6 text-center text-sm">
              Already have an account? <Link to="/login" className="text-red-500 hover:underline">Login here</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default Signup;
