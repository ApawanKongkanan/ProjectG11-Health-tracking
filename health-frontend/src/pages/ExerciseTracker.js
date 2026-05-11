import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const ACTIVITY_TYPES = ['Running', 'Walking', 'Cycling', 'Swimming', 'Yoga', 'Weight Training', 'Hiking', 'Other'];

const ACTIVITY_ICONS = {
  'Running': '🏃',
  'Walking': '🚶',
  'Cycling': '🚴',
  'Swimming': '🏊',
  'Yoga': '🧘',
  'Weight Training': '🏋️',
  'Hiking': '🥾',
  'Other': '💪'
};

function ExerciseTracker() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    activityType: 'Running',
    duration: '',
    distance: '',
    caloriesBurned: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    fetchLogs();
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterType]);

  const fetchLogs = async () => {
    try {
      const params = filterType ? `?type=${filterType}` : '';
      const response = await api.get(`/exercise/logs${params}`);
      if (response.data.success) {
        setLogs(response.data.logs);
      }
    } catch (err) {
      console.error('Failed to fetch logs:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/exercise/stats?period=week');
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.duration || parseInt(formData.duration) < 1) {
      return alert('Please enter duration (minutes)');
    }

    setLoading(true);
    try {
      const response = await api.post('/exercise/log', {
        ...formData,
        duration: parseInt(formData.duration),
        distance: parseFloat(formData.distance || 0),
        caloriesBurned: parseInt(formData.caloriesBurned || 0)
      });

      if (response.data.success) {
        alert('Exercise logged successfully!');
        setFormData({
          activityType: 'Running',
          duration: '',
          distance: '',
          caloriesBurned: '',
          date: new Date().toISOString().split('T')[0],
          notes: ''
        });
        fetchLogs();
        fetchStats();
      }
    } catch (err) {
      alert('Save failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this entry?')) return;
    try {
      await api.delete(`/exercise/${id}`);
      fetchLogs();
      fetchStats();
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const formatDuration = (mins) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in slide-in-from-bottom-4 duration-700 font-sans">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard title="Workouts" value={stats.workoutCount} icon="🔥" color="bg-orange-50 text-orange-500" />
          <StatCard title="Duration" value={formatDuration(stats.totalDuration)} icon="⏱️" color="bg-green-50 text-green-500" />
          <StatCard title="Distance" value={`${stats.totalDistance} km`} icon="📍" color="bg-blue-50 text-blue-500" />
          <StatCard title="Calories" value={`${stats.totalCalories} kcal`} icon="🔥" color="bg-red-50 text-red-500" />
        </div>
      )}

      {/* Streak Badge */}
      {stats && stats.streak > 0 && (
        <div className="bg-gradient-to-r from-[#219B72] to-[#1a7d5c] p-5 rounded-[2rem] text-white shadow-lg flex items-center gap-4">
          <span className="text-4xl">🔥</span>
          <div>
            <p className="text-white/70 text-[10px] font-black uppercase tracking-widest">Streak</p>
            <p className="text-2xl font-black">{stats.streak} day streak!</p>
          </div>
        </div>
      )}

      {/* Add Exercise Form */}
      <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
        <h3 className="font-black text-gray-800 mb-6 flex items-center gap-2">
          <span>➕</span> Log Exercise
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="col-span-2">
              <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase">Type</label>
              <select
                className="w-full p-4 bg-gray-50 rounded-2xl border-none font-bold text-sm"
                value={formData.activityType}
                onChange={(e) => setFormData({ ...formData, activityType: e.target.value })}
              >
                {ACTIVITY_TYPES.map(t => <option key={t} value={t}>{ACTIVITY_ICONS[t]} {t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase">Duration (min)</label>
              <input
                type="number"
                min="1"
                className="w-full p-4 bg-gray-50 rounded-2xl border-none font-bold"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase">Distance (km)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="w-full p-4 bg-gray-50 rounded-2xl border-none font-bold"
                value={formData.distance}
                onChange={(e) => setFormData({ ...formData, distance: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase">Calories (kcal)</label>
              <input
                type="number"
                min="0"
                className="w-full p-4 bg-gray-50 rounded-2xl border-none font-bold"
                value={formData.caloriesBurned}
                onChange={(e) => setFormData({ ...formData, caloriesBurned: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase">Date</label>
              <input
                type="date"
                className="w-full p-4 bg-gray-50 rounded-2xl border-none font-bold text-sm"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase">Notes</label>
            <input
              type="text"
              className="w-full p-4 bg-gray-50 rounded-2xl border-none font-bold text-sm"
              placeholder="e.g. Felt very tired today..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#219B72] text-white py-4 rounded-2xl font-black shadow-lg hover:bg-[#1a7d5c] transition-all disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Log Exercise 🚀'}
          </button>
        </form>
      </div>

      {/* Activity Breakdown */}
      {stats && Object.keys(stats.activityBreakdown).length > 0 && (
        <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-800 mb-4">Activity Breakdown (This Week)</h3>
          <div className="space-y-3">
            {Object.entries(stats.activityBreakdown).map(([type, duration]) => (
              <div key={type} className="flex items-center gap-3">
                <span className="text-xl">{ACTIVITY_ICONS[type]}</span>
                <span className="text-sm font-bold text-gray-700 w-32">{type}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-[#219B72] h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, (duration / stats.totalDuration) * 100)}%`
                    }}
                  />
                </div>
                <span className="text-xs font-bold text-gray-400">{formatDuration(duration)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History */}
      <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-black text-gray-800">Workout History</h3>
          <select
            className="p-2 bg-gray-50 rounded-xl border-none font-bold text-xs"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="">All</option>
            {ACTIVITY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {logs.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <span className="text-4xl block mb-3">🏃</span>
            <p className="font-bold text-sm">No workout history yet</p>
            <p className="text-xs mt-1">Log your first workout to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div key={log._id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all group">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm">
                  {ACTIVITY_ICONS[log.activityType]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 text-sm">{log.activityType}</p>
                  <p className="text-[10px] text-gray-400 font-bold">{formatDate(log.date)} {log.notes && `· ${log.notes}`}</p>
                </div>
                <div className="text-right">
                  <p className="font-black text-sm text-gray-800">{formatDuration(log.duration)}</p>
                  {log.caloriesBurned > 0 && (
                    <p className="text-[10px] text-gray-400 font-bold">{log.caloriesBurned} kcal</p>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(log._id)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-red-400 hover:text-red-600 transition-all text-lg"
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100">
      <div className={`w-10 h-10 ${color} rounded-2xl flex items-center justify-center text-xl mb-3`}>
        {icon}
      </div>
      <p className="text-gray-400 font-bold text-[10px] uppercase tracking-wider">{title}</p>
      <p className="text-lg font-black text-gray-800">{value}</p>
    </div>
  );
}

export default ExerciseTracker;
