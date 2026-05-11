import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

function Register() {
  // --- State management ---
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [sex, setSex] = useState(''); 
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!sex) return alert("Please select your biological sex.");

    try {
      const response = await api.post('/auth/register', {
        name: fullName,
        email: email,
        password: password,
        biologicalSex: sex
      });

      const userData = response.data.user;
      const token = response.data.token;
      localStorage.setItem('user', JSON.stringify({ ...userData, token }));

      alert('Registration Successful!');
      navigate('/home'); 
    } catch (err) {
      alert('Registration Failed: ' + (err.response?.data?.message || 'Error occurred'));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9F3F3] p-4">
      <div className="bg-white w-full max-w-sm p-8 rounded-[2.5rem] shadow-2xl border border-[#86B3A0]/10">
        
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-[#219B72] tracking-widest mb-1 uppercase">
            Join Us
          </h1>
          <p className="text-gray-500 text-sm font-medium">Create an account to track your health</p>
        </div>

        <form className="space-y-4" onSubmit={handleRegister}>
          <input 
            className="w-full px-5 py-3.5 bg-[#F9F3F3]/30 border border-[#86B3A0]/20 rounded-xl focus:border-[#219B72] outline-none text-sm font-medium transition-all" 
            placeholder="Full Name" type="text" value={fullName}
            onChange={(e) => setFullName(e.target.value)} required
          />
          <input 
            className="w-full px-5 py-3.5 bg-[#F9F3F3]/30 border border-[#86B3A0]/20 rounded-xl focus:border-[#219B72] outline-none text-sm font-medium transition-all" 
            placeholder="Email Address" type="email" value={email}
            onChange={(e) => setEmail(e.target.value)} required
          />
          <input 
            className="w-full px-5 py-3.5 bg-[#F9F3F3]/30 border border-[#86B3A0]/20 rounded-xl focus:border-[#219B72] outline-none text-sm font-medium transition-all" 
            placeholder="Password" type="password" value={password}
            onChange={(e) => setPassword(e.target.value)} required
          />
          
          {/* --- New Gender Selection UI --- */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setSex('Male')}
              className={`flex-1 py-3.5 rounded-xl border transition-all text-sm font-bold ${
                sex === 'Male' 
                ? 'bg-[#219B72] text-white border-[#219B72] shadow-md scale-[1.02]' 
                : 'bg-white text-gray-400 border-[#86B3A0]/20 hover:border-[#219B72]/50'
              }`}
            >
              Male
            </button>
            <button
              type="button"
              onClick={() => setSex('Female')}
              className={`flex-1 py-3.5 rounded-xl border transition-all text-sm font-bold ${
                sex === 'Female' 
                ? 'bg-[#219B72] text-white border-[#219B72] shadow-md scale-[1.02]' 
                : 'bg-white text-gray-400 border-[#86B3A0]/20 hover:border-[#219B72]/50'
              }`}
            >
              Female
            </button>
          </div>
          
          <button type="submit" className="w-full py-3.5 bg-[#219B72] hover:bg-[#1a7d5c] text-white text-md font-bold rounded-xl shadow-md transition-all active:scale-[0.98] mt-2">
            Create Account
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-xs text-gray-400 font-medium">
            Already have an account? <Link to="/" className="text-[#F3A94B] font-bold hover:underline">Log In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;