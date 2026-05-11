import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/auth/login', {
        email,
        password
      });

      const userData = response.data.user;
      const token = response.data.token;
      
      // เก็บข้อมูล User + Token ลง LocalStorage
      localStorage.setItem('user', JSON.stringify({ ...userData, token }));
      
      alert('Welcome back! Login Successful.');
      navigate('/home'); 
    } catch (err) {
      alert('Login Failed: ' + (err.response?.data?.message || 'Invalid Credentials'));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9F3F3] p-4">
      <div className="bg-white w-full max-w-sm p-8 rounded-[2.5rem] shadow-2xl border border-[#86B3A0]/10">
        
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            <img 
              src="/logo.png" 
              alt="Health Tracker Logo" 
              className="w-48 h-auto drop-shadow-sm transition-transform duration-500 hover:scale-105" 
            />
          </div>
          <h1 className="text-2xl font-bold text-[#219B72] tracking-widest uppercase mb-1">
            Health Tracking
          </h1>
          <p className="text-gray-500 text-sm font-medium leading-relaxed">
            "Please login to your account."
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleLogin}>
          <input 
            className="w-full px-5 py-3.5 bg-[#F9F3F3]/30 border border-[#86B3A0]/20 rounded-xl focus:border-[#219B72] focus:bg-white outline-none transition-all text-sm font-medium" 
            placeholder="Email Address" type="email" value={email}
            onChange={(e) => setEmail(e.target.value)} required
          />
          <input 
            className="w-full px-5 py-3.5 bg-[#F9F3F3]/30 border border-[#86B3A0]/20 rounded-xl focus:border-[#219B72] focus:bg-white outline-none transition-all text-sm font-medium" 
            placeholder="Password" type="password" value={password}
            onChange={(e) => setPassword(e.target.value)} required
          />
          <button type="submit" className="w-full py-3.5 bg-[#219B72] hover:bg-[#1a7d5c] text-white text-md font-bold rounded-xl shadow-md transition-all active:scale-[0.98] mt-2">
            Sign In
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-xs text-gray-400 font-medium">
            New here? {' '}
            <Link to="/register" className="text-[#F3A94B] font-bold hover:underline">
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
