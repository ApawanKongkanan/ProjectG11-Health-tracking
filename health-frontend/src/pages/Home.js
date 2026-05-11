import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PeriodTracker from './PeriodTracker';
import ExerciseTracker from './ExerciseTracker';
import GoalSetting from './GoalSetting';

function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dash');

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    } else {
      navigate('/');
    }
  }, [navigate]);

  if (!user) {
    return <div className="min-h-screen bg-[#F9F3F3] flex items-center justify-center font-bold">Loading...</div>;
  }

const handleLogout = () => {
    localStorage.removeItem('user'); 
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F9F3F3] font-sans antialiased text-gray-800 pb-28 md:pb-10 selection:bg-[#219B72]/20">
      
      {/* --- 1. TOP HEADER (PC & Tablet) --- */}
      <header className="bg-white/90 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-6 h-20 md:h-24 flex justify-between items-center">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 md:w-10 md:h-10 bg-[#219B72] rounded-xl flex items-center justify-center text-white font-bold shadow-lg">H</div>
            <h1>Welcome, {user?.name || 'Guest'}! 👋</h1>
            <h2 className="text-[#219B72] font-black text-lg md:text-xl tracking-tighter uppercase">HEALTHY YOU</h2>
          </div>

          {/* PC Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
            <NavHeaderItem icon="📊" label="Dashboard" active={activeTab === 'dash'} onClick={() => setActiveTab('dash')} />
            <NavHeaderItem icon="😊" label="Mood" active={activeTab === 'mood'} onClick={() => setActiveTab('mood')} />
            <NavHeaderItem icon="😴" label="Sleep" active={activeTab === 'sleep'} onClick={() => setActiveTab('sleep')} />
            <NavHeaderItem icon="💧" label="Water" active={activeTab === 'water'} onClick={() => setActiveTab('water')} />
            <NavHeaderItem icon="💪" label="Exercise" active={activeTab === 'exercise'} onClick={() => setActiveTab('exercise')} />
            <NavHeaderItem icon="🎯" label="Goals" active={activeTab === 'goals'} onClick={() => setActiveTab('goals')} />
            <NavHeaderItem icon="🏃" label="Workout" active={activeTab === 'work'} onClick={() => setActiveTab('work')} />
{user?.biologicalSex === 'Female' && (
  <NavHeaderItem icon="🩸" label="Period" active={activeTab === 'period'} onClick={() => setActiveTab('period')} isPrivate />
)}
          </nav>

          {/* Profile & Logout */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 bg-white p-1 pr-4 rounded-full border border-gray-200 shadow-sm">
              <div className="w-9 h-9 bg-[#F3A94B] rounded-full border-2 border-white shadow-sm flex items-center justify-center text-white font-bold text-sm">
                {user.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <span className="hidden md:block text-xs font-bold text-gray-700 tracking-tight">{user.name}</span>
            </div>
            <button onClick={handleLogout} className="hidden md:block px-5 py-2.5 bg-red-50 text-red-500 rounded-2xl font-bold hover:bg-red-100 transition-all text-xs tracking-wide">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* --- 2. MAIN CONTENT AREA --- */}
      <main className="max-w-7xl mx-auto p-6 md:p-10">
        
        {activeTab === 'period' ? (
          <PeriodTracker />
        ) : activeTab === 'exercise' ? (
          <ExerciseTracker />
        ) : activeTab === 'goals' ? (
          <GoalSetting />
        ) : (
          <div className="animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="mb-8 md:mb-10 text-center md:text-left">
              <h1 className="text-2xl md:text-4xl font-black text-gray-900 leading-tight tracking-tight">Welcome, {user.name}! 👋</h1>
              <p className="text-gray-500 font-semibold text-sm md:text-lg mt-1">Ready to track your health today?</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-10">
              <StatCard title="Today's Mood" value="No Data" icon="😊" color="bg-orange-50 text-orange-400" />
              <StatCard title="Last Night Sleep" value="0h 0m" icon="🌙" color="bg-purple-50 text-purple-400" />
              <StatCard title="Water Intake" value="0 / 8" icon="💧" color="bg-blue-50 text-blue-400" />
              <StatCard title="Exercise Today" value="0m" icon="🔥" color="bg-red-50 text-red-400" />
            </div>

            {/* Analysis & Goals Section */}
<div className="grid grid-cols-1 gap-6 md:gap-8"> 
  <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
    <h3 className="font-bold text-lg mb-6 flex items-center gap-2 tracking-tight italic"><span>📅</span> Weekly Sleep Analysis</h3>
    <div className="h-48 md:h-52 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-400 text-xs md:text-sm text-center p-6 font-bold uppercase tracking-widest">
        No records found for this week.
    </div>
  </div>
</div>
          </div>
        )}
      </main>

      {/* --- 3. BOTTOM NAVIGATION (Mobile) --- */}
      <nav className="md:hidden fixed bottom-6 left-6 right-6 bg-white/95 backdrop-blur-xl h-20 rounded-[2.2rem] shadow-2xl border border-white/50 flex items-center justify-around px-2 z-50">
        <BottomNavItem icon="📊" label="Dash" active={activeTab === 'dash'} onClick={() => setActiveTab('dash')} />
        <BottomNavItem icon="😊" label="Mood" active={activeTab === 'mood'} onClick={() => setActiveTab('mood')} />
        <BottomNavItem icon="😴" label="Sleep" active={activeTab === 'sleep'} onClick={() => setActiveTab('sleep')} />
        <BottomNavItem icon="💧" label="Water" active={activeTab === 'water'} onClick={() => setActiveTab('water')} />
        <BottomNavItem icon="💪" label="Exercise" active={activeTab === 'exercise'} onClick={() => setActiveTab('exercise')} />
        <BottomNavItem icon="🎯" label="Goals" active={activeTab === 'goals'} onClick={() => setActiveTab('goals')} />
        <BottomNavItem icon="🏃" label="Work" active={activeTab === 'work'} onClick={() => setActiveTab('work')} />
{user?.biologicalSex === 'Female' && (
  <BottomNavItem icon="🩸" label="Period" active={activeTab === 'period'} onClick={() => setActiveTab('period')} />
)}
        
        <button onClick={handleLogout} className="flex flex-col items-center justify-center flex-1 h-full text-red-400 group">
          <span className="text-xl group-hover:scale-110 transition-transform">🚪</span>
          <span className="text-[9px] font-black mt-1 tracking-tighter uppercase">Exit</span>
        </button>
      </nav>
    </div>
  );
}

// --- Sub-Components (UI Elements) ---

function NavHeaderItem({ icon, label, active, onClick, isPrivate }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold transition-all text-xs tracking-tight ${
      active ? 'bg-[#219B72] text-white shadow-md' : 'text-gray-400 hover:text-[#219B72]'
    }`}>
      <span>{icon}</span> 
      <span>{label}</span>
      {isPrivate && <span className="text-[8px] bg-white/20 px-1 rounded-sm ml-1 uppercase font-black">P</span>}
    </button>
  );
}

function BottomNavItem({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center justify-center flex-1 h-full group font-sans">
      <span className={`text-2xl transition-all duration-300 ${active ? 'scale-110 -translate-y-1' : 'opacity-60 grayscale-[0.3]'}`}>
        {icon}
      </span>
      <span className={`text-[9px] font-black mt-1 tracking-tighter uppercase transition-colors ${
        active ? 'text-[#219B72]' : 'text-gray-400'
      }`}>
        {label}
      </span>
      <div className={`w-1 h-1 rounded-full mt-0.5 transition-all duration-300 ${active ? 'bg-[#219B72] scale-100' : 'bg-transparent scale-0'}`} />
    </button>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className="bg-white p-5 md:p-8 rounded-[2.2rem] shadow-sm border border-gray-100 transition-all hover:shadow-md hover:-translate-y-1 group">
      <div className={`w-10 h-10 md:w-14 md:h-14 ${color} rounded-2xl flex items-center justify-center mb-4 md:mb-6 text-xl md:text-2xl shadow-sm transition-transform group-hover:rotate-6`}>
        {icon}
      </div>
      <h3 className="text-gray-400 font-bold text-[10px] md:text-xs uppercase tracking-[0.1em] mb-1">{title}</h3>
      <p className="text-lg md:text-2xl font-black text-gray-800 tracking-tight">{value}</p>
    </div>
  );
}

function ProgressBar({ label, progress, color }) {
  return (
    <div className="font-sans">
      <div className="flex justify-between mb-2 text-xs md:text-sm font-bold tracking-tight">
        <span className="text-gray-600">{label}</span>
        <span className="text-gray-400">{progress}%</span>
      </div>
      <div className="w-full bg-gray-100 h-2.5 md:h-3 rounded-full overflow-hidden shadow-inner p-0.5">
        <div className={`${color} h-full rounded-full transition-all duration-1000 ease-out`} style={{ width: `${progress}%` }}></div>
      </div>
    </div>
  );
}

export default Home;