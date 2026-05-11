import React, { useEffect, useMemo, useState } from 'react';
import api from '../utils/api';

const moodOptions = [
  {
    key: 'joyful',
    label: 'Joyful',
    emoji: '🌞',
    description: 'Bright, energized, and ready to move through the day.',
    badge: 'Warm Lift',
    color: '#F4C95D',
    cardClass: 'mood-joyful',
    buttonClass: 'bg-[#F4C95D] text-[#6B4E00] hover:bg-[#efbf42]',
  },
  {
    key: 'calm',
    label: 'Calm',
    emoji: '🍃',
    description: 'Steady, grounded, and comfortably in control.',
    badge: 'Nature Ease',
    color: '#9DD9B8',
    cardClass: 'mood-calm',
    buttonClass: 'bg-[#9DD9B8] text-[#15543B] hover:bg-[#8ccca8]',
  },
  {
    key: 'neutral',
    label: 'Neutral',
    emoji: '☁️',
    description: 'Balanced and even, with no strong emotional pull.',
    badge: 'Soft Balance',
    color: '#EFE6D8',
    cardClass: 'mood-neutral',
    buttonClass: 'bg-[#EFE6D8] text-[#6D5A45] hover:bg-[#e6dac7]',
  },
  {
    key: 'stressed',
    label: 'Stressed',
    emoji: '🔥',
    description: 'Overloaded, tense, or carrying more pressure than usual.',
    badge: 'Needs Space',
    color: '#F2A37E',
    cardClass: 'mood-stressed',
    buttonClass: 'bg-[#F2A37E] text-[#6A2C14] hover:bg-[#eb9468]',
  },
  {
    key: 'sad',
    label: 'Sad',
    emoji: '🌧️',
    description: 'Low, quiet, and in need of softness or rest.',
    badge: 'Gentle Blue',
    color: '#A8C7E8',
    cardClass: 'mood-sad',
    buttonClass: 'bg-[#A8C7E8] text-[#20496F] hover:bg-[#99bbdf]',
  },
];

const todayString = new Date().toISOString().split('T')[0];

function MoodTracker() {
  const [moods, setMoods] = useState([]);
  const [selectedMoodKey, setSelectedMoodKey] = useState('calm');
  const [note, setNote] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayString);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const selectedMood = useMemo(
    () => moodOptions.find((item) => item.key === selectedMoodKey) || moodOptions[1],
    [selectedMoodKey]
  );

  const latestMood = moods[0] || null;
  const weeklyCount = moods.filter((item) => {
    const today = new Date();
    const moodDate = new Date(item.date);
    const diff = (today - moodDate) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 6;
  }).length;

  const positiveCount = moods.filter((item) => ['joyful', 'calm'].includes(item.moodKey)).length;

  const fetchMoods = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/mood');
      setMoods(response.data.moods || []);
    } catch (error) {
      alert('Unable to load mood entries: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMoods();
  }, []);

  const resetForm = () => {
    setSelectedMoodKey('calm');
    setNote('');
    setSelectedDate(todayString);
    setEditingId(null);
  };

  const handleSaveMood = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const payload = {
        moodKey: selectedMood.key,
        moodLabel: selectedMood.label,
        note,
        color: selectedMood.color,
        date: selectedDate,
      };

      if (editingId) {
        await api.put(`/mood/${editingId}`, payload);
      } else {
        await api.post('/mood', payload);
      }

      await fetchMoods();
      resetForm();
      alert(editingId ? 'Mood entry updated successfully.' : 'Mood entry saved successfully.');
    } catch (error) {
      alert('Unable to save mood entry: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditMood = (mood) => {
    setEditingId(mood._id);
    setSelectedMoodKey(mood.moodKey);
    setNote(mood.note || '');
    setSelectedDate(mood.date);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteMood = async (id) => {
    const isConfirmed = window.confirm('Do you want to delete this mood entry?');
    if (!isConfirmed) return;

    try {
      await api.delete(`/mood/${id}`);
      if (editingId === id) {
        resetForm();
      }
      await fetchMoods();
      alert('Mood entry deleted.');
    } catch (error) {
      alert('Unable to delete mood entry: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <section className={`mood-grain relative overflow-hidden rounded-[3rem] p-8 md:p-10 text-gray-900 shadow-xl border border-white/50 ${selectedMood.cardClass}`}>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.24em] text-gray-700/70 mb-3">Daily Mood Journal</p>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-3">Capture how today feels.</h2>
          </div>

          <div className="bg-white/55 backdrop-blur-md rounded-[2rem] px-5 py-4 shadow-sm border border-white/60 min-w-[220px]">
            <p className="text-[10px] uppercase tracking-[0.2em] font-black text-gray-500 mb-2">Latest Mood</p>
            <div className="flex items-center gap-3">
              <div className="text-4xl">{latestMood ? moodOptions.find((item) => item.key === latestMood.moodKey)?.emoji : selectedMood.emoji}</div>
              <div>
                <p className="text-xl font-black tracking-tight">
                  {latestMood ? latestMood.moodLabel : selectedMood.label}
                </p>
                <p className="text-xs font-bold text-gray-500">
                  {latestMood ? formatDateLabel(latestMood.date) : 'No mood saved yet'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <MiniStatCard title="Entries This Week" value={`${weeklyCount}`} helper="Saved during the last 7 days" icon="🗓️" />
        <MiniStatCard title="Positive Days" value={`${positiveCount}`} helper="Joyful and Calm entries" icon="🌿" />
        <MiniStatCard title="Current Selection" value={selectedMood.label} helper={selectedMood.badge} icon={selectedMood.emoji} />
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-6">
        <div className="bg-white p-6 md:p-8 rounded-[3rem] border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-[#219B72] mb-2">Daily Check-In</p>
              <h3 className="text-2xl font-black tracking-tight text-gray-900">
                {editingId ? 'Edit your entry' : 'Record your mood'}
              </h3>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded-2xl bg-gray-100 text-gray-600 font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSaveMood} className="space-y-6">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-[0.18em] text-gray-400 mb-3">Pick a mood</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {moodOptions.map((mood) => (
                  <button
                    key={mood.key}
                    type="button"
                    onClick={() => setSelectedMoodKey(mood.key)}
                    className={`mood-grain relative overflow-hidden rounded-[2rem] p-5 text-left border transition-all duration-300 ${mood.cardClass} ${selectedMoodKey === mood.key ? 'ring-2 ring-offset-2 ring-[#219B72] border-[#219B72] shadow-lg -translate-y-0.5' : 'border-transparent hover:shadow-md hover:-translate-y-0.5'}`}
                  >
                    <div className="relative z-10">
                      <div className="flex items-start justify-between gap-3 mb-6">
                        <span className="text-3xl">{mood.emoji}</span>
                        <span className="text-[10px] px-2.5 py-1 rounded-full bg-white/60 font-black uppercase tracking-wider text-gray-600">
                          {mood.badge}
                        </span>
                      </div>
                      <h4 className="text-lg font-black tracking-tight mb-1">{mood.label}</h4>
                      <p className="text-sm font-semibold text-gray-700/80 leading-relaxed">{mood.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-5">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.18em] text-gray-400 mb-3">Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-4 rounded-[1.5rem] bg-[#F9F3F3] border border-[#e9dfdf] outline-none font-bold text-sm focus:border-[#219B72]"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.18em] text-gray-400 mb-3">Short note</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={4}
                  maxLength={280}
                  placeholder="Add a short reflection about what shaped your mood today."
                  className="w-full px-5 py-4 rounded-[1.8rem] bg-[#F9F3F3] border border-[#e9dfdf] outline-none font-medium text-sm resize-none focus:border-[#219B72]"
                />
                <div className="mt-2 text-right text-[11px] font-bold text-gray-400">{note.length}/280</div>
              </div>
            </div>

            <div className={`mood-grain relative overflow-hidden rounded-[2rem] p-5 border border-white/60 shadow-sm ${selectedMood.cardClass}`}>
              <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="text-5xl">{selectedMood.emoji}</div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] font-black text-gray-500 mb-1">Selected Mood</p>
                    <p className="text-2xl font-black tracking-tight">{selectedMood.label}</p>
                    <p className="text-sm font-semibold text-gray-700/80">{selectedMood.description}</p>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isSaving}
                  className={`px-6 py-4 rounded-[1.5rem] font-black text-sm shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed ${selectedMood.buttonClass}`}
                >
                  {isSaving ? 'Saving...' : editingId ? 'Update Entry' : 'Save Entry'}
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 md:p-8 rounded-[3rem] border border-gray-100 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#219B72] mb-3">Visual Mood Guide</p>
            <h3 className="text-2xl font-black tracking-tight mb-3 text-gray-900">Color tells the feeling first.</h3>
            <p className="text-sm font-semibold text-gray-500 leading-relaxed mb-5">
              Warm yellow signals Joyful, natural green feels Calm, soft cream stays Neutral,
              peach-orange marks Stressed, and muted blue communicates Sad at a glance.
              A gentle grain overlay keeps every card blended with the project’s existing wellness theme.
            </p>
            <div className="space-y-3">
              {moodOptions.map((mood) => (
                <div key={mood.key} className="flex items-center justify-between gap-4 bg-[#faf7f4] px-4 py-3 rounded-[1.4rem]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl shadow-inner border border-white" style={{ backgroundColor: mood.color }} />
                    <div>
                      <p className="font-black text-sm tracking-tight">{mood.label}</p>
                      <p className="text-[11px] font-bold text-gray-400">{mood.badge}</p>
                    </div>
                  </div>
                  <div className="text-2xl">{mood.emoji}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-[3rem] border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400 mb-2">History</p>
                <h3 className="text-2xl font-black tracking-tight text-gray-900">Recent entries</h3>
              </div>
              <span className="px-3 py-2 bg-[#F0F9F6] rounded-2xl text-[#219B72] text-xs font-black">{moods.length} items</span>
            </div>

            {isLoading ? (
              <div className="h-40 rounded-[2rem] bg-[#faf7f4] flex items-center justify-center text-sm font-bold text-gray-400">Loading mood history...</div>
            ) : moods.length === 0 ? (
              <div className="h-40 rounded-[2rem] bg-[#faf7f4] border border-dashed border-[#e7dbdb] flex items-center justify-center text-center px-6 text-sm font-bold text-gray-400 leading-relaxed">
                No mood entries yet. Save your first check-in to start your history.
              </div>
            ) : (
              <div className="space-y-4 max-h-[560px] overflow-auto pr-1">
                {moods.map((mood) => {
                  const moodMeta = moodOptions.find((item) => item.key === mood.moodKey) || moodOptions[2];
                  return (
                    <div key={mood._id} className={`mood-grain relative overflow-hidden rounded-[2.2rem] p-5 border border-white/70 shadow-sm ${moodMeta.cardClass}`}>
                      <div className="relative z-10">
                        <div className="flex items-start justify-between gap-4 mb-4">
                          <div className="flex items-center gap-3">
                            <span className="text-4xl">{moodMeta.emoji}</span>
                            <div>
                              <p className="text-xl font-black tracking-tight">{mood.moodLabel}</p>
                              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gray-500">{formatDateLabel(mood.date)}</p>
                            </div>
                          </div>
                          <span className="px-3 py-1.5 rounded-full bg-white/60 text-[10px] font-black uppercase tracking-widest text-gray-600">
                            {moodMeta.badge}
                          </span>
                        </div>

                        <p className="text-sm font-semibold text-gray-700/80 leading-relaxed min-h-[42px]">
                          {mood.note?.trim() ? mood.note : 'No note added for this day.'}
                        </p>

                        <div className="mt-5 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleEditMood(mood)}
                            className="px-4 py-3 rounded-[1.3rem] bg-white/70 hover:bg-white text-gray-700 font-black text-xs uppercase tracking-wider transition-all"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMood(mood._id)}
                            className="px-4 py-3 rounded-[1.3rem] bg-red-50 hover:bg-red-100 text-red-500 font-black text-xs uppercase tracking-wider transition-all"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function MiniStatCard({ title, value, helper, icon }) {
  return (
    <div className="bg-white p-5 md:p-6 rounded-[2.3rem] border border-gray-100 shadow-sm">
      <div className="w-12 h-12 rounded-2xl bg-[#F0F9F6] flex items-center justify-center text-2xl shadow-sm mb-4">
        {icon}
      </div>
      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400 mb-2">{title}</p>
      <h3 className="text-2xl font-black tracking-tight text-gray-900">{value}</h3>
      <p className="text-sm font-semibold text-gray-500 mt-1">{helper}</p>
    </div>
  );
}

function formatDateLabel(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default MoodTracker;
