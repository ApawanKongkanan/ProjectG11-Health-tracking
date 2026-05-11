import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const GOAL_TYPES = [
  { key: 'daily_exercise_min', label: 'Daily Exercise', unit: 'min', period: 'daily', color: '#34C759', ringColor: 'stroke-green-500' },
  { key: 'daily_calories', label: 'Daily Calories', unit: 'kcal', period: 'daily', color: '#FF3B30', ringColor: 'stroke-red-500' },
  { key: 'daily_distance_km', label: 'Daily Distance', unit: 'km', period: 'daily', color: '#007AFF', ringColor: 'stroke-blue-500' },
  { key: 'weekly_workouts', label: 'Weekly Workouts', unit: 'workouts', period: 'weekly', color: '#FF9500', ringColor: 'stroke-orange-500' },
  { key: 'weekly_distance_km', label: 'Weekly Distance', unit: 'km', period: 'weekly', color: '#5856D6', ringColor: 'stroke-purple-500' }
];

function RingProgress({ label, percent, color, size = 120 }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f3f4f6"
            strokeWidth="10"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-black text-gray-800">{percent}%</span>
        </div>
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{label}</span>
    </div>
  );
}

function GoalSetting() {
  const [goals, setGoals] = useState([]);
  const [progress, setProgress] = useState([]);
  const [formData, setFormData] = useState({
    goalType: 'daily_exercise_min',
    targetValue: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchGoals();
    fetchProgress();
  }, []);

  const fetchGoals = async () => {
    try {
      const res = await api.get('/goals');
      if (res.data.success) setGoals(res.data.goals);
    } catch (err) {
      console.error('Failed to fetch goals:', err);
    }
  };

  const fetchProgress = async () => {
    try {
      const res = await api.get('/goals/progress');
      if (res.data.success) setProgress(res.data.progress);
    } catch (err) {
      console.error('Failed to fetch progress:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.targetValue || parseFloat(formData.targetValue) < 1) {
      return alert('Please enter a target value');
    }

    const config = GOAL_TYPES.find(g => g.key === formData.goalType);

    setLoading(true);
    try {
      await api.post('/goals', {
        goalType: formData.goalType,
        targetValue: parseFloat(formData.targetValue),
        period: config.period
      });
      setFormData({ goalType: 'daily_exercise_min', targetValue: '' });
      fetchGoals();
      fetchProgress();
    } catch (err) {
      alert('Failed to set goal: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this goal?')) return;
    try {
      await api.delete(`/goals/${id}`);
      fetchGoals();
      fetchProgress();
    } catch (err) {
      alert('Failed to remove goal: ' + (err.response?.data?.message || err.message));
    }
  };

  const dailyProgress = progress.filter(p => p.period === 'daily');
  const weeklyProgress = progress.filter(p => p.period === 'weekly');

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in slide-in-from-bottom-4 duration-700 font-sans">

      {/* Daily Activity Rings */}
      {dailyProgress.length > 0 && (
        <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-800 mb-6 text-center">Daily Activity Rings</h3>
          <div className="flex justify-center gap-6 md:gap-10 flex-wrap">
            {dailyProgress.map(p => {
              const config = GOAL_TYPES.find(g => g.key === p.goalType);
              return (
                <RingProgress
                  key={p.goalType}
                  label={config?.label || p.goalType}
                  percent={p.percent}
                  color={config?.color || '#219B72'}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Weekly Progress Bars */}
      {weeklyProgress.length > 0 && (
        <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-800 mb-6">Weekly Goals</h3>
          <div className="space-y-5">
            {weeklyProgress.map(p => {
              const config = GOAL_TYPES.find(g => g.key === p.goalType);
              return (
                <div key={p.goalType}>
                  <div className="flex justify-between mb-2">
                    <span className="text-xs font-bold text-gray-700">{config?.label || p.goalType}</span>
                    <span className="text-xs font-bold text-gray-400">
                      {p.currentValue} / {p.targetValue} {config?.unit}
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        p.completed ? 'bg-[#219B72]' : 'bg-gray-400'
                      }`}
                      style={{ width: `${p.percent}%` }}
                    />
                  </div>
                  {p.completed && (
                    <p className="text-[10px] font-black text-[#219B72] mt-1 uppercase tracking-wider">Goal Reached!</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Set New Goal */}
      <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
        <h3 className="font-black text-gray-800 mb-6 flex items-center gap-2">
          <span>🎯</span> Set a Goal
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase">Goal Type</label>
              <select
                className="w-full p-4 bg-gray-50 rounded-2xl border-none font-bold text-sm"
                value={formData.goalType}
                onChange={(e) => setFormData({ ...formData, goalType: e.target.value })}
              >
                {GOAL_TYPES.map(g => (
                  <option key={g.key} value={g.key}>
                    {g.label} ({g.period})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase">Target</label>
              <input
                type="number"
                min="1"
                step="0.1"
                className="w-full p-4 bg-gray-50 rounded-2xl border-none font-bold"
                placeholder={GOAL_TYPES.find(g => g.key === formData.goalType)?.unit}
                value={formData.targetValue}
                onChange={(e) => setFormData({ ...formData, targetValue: e.target.value })}
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#219B72] text-white py-4 rounded-2xl font-black shadow-lg hover:bg-[#1a7d5c] transition-all disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Set Goal 🚀'}
          </button>
        </form>
      </div>

      {/* Active Goals List */}
      {goals.length > 0 && (
        <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-800 mb-6">Active Goals</h3>
          <div className="space-y-3">
            {goals.map(goal => {
              const config = GOAL_TYPES.find(g => g.key === goal.goalType);
              const p = progress.find(pr => pr.goalType === goal.goalType);
              return (
                <div key={goal._id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl group">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: config?.color || '#ccc' }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-gray-800">{config?.label || goal.goalType}</p>
                    <p className="text-[10px] text-gray-400 font-bold">
                      Target: {goal.targetValue} {config?.unit} · {goal.period}
                    </p>
                  </div>
                  {p && (
                    <div className="text-right">
                      <p className={`text-xs font-black ${p.completed ? 'text-[#219B72]' : 'text-gray-500'}`}>
                        {p.percent}%
                      </p>
                    </div>
                  )}
                  <button
                    onClick={() => handleDelete(goal._id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-red-400 hover:text-red-600 transition-all text-lg"
                    title="Remove"
                  >
                    🗑️
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default GoalSetting;
