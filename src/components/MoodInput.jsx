import React, { useState } from 'react';
import { Save, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

const MoodInput = ({ user, onSave, onCancel }) => {
  const [mood, setMood] = useState(3);
  const [triggers, setTriggers] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const moods = [
    { value: 1, emoji: '😢', label: 'Very Bad', color: 'text-red-400' },
    { value: 2, emoji: '😟', label: 'Bad', color: 'text-orange-400' },
    { value: 3, emoji: '😐', label: 'Okay', color: 'text-yellow-400' },
    { value: 4, emoji: '😊', label: 'Good', color: 'text-green-400' },
    { value: 5, emoji: '😄', label: 'Great', color: 'text-green-500' },
  ];

  const handleSave = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('mood_entries')
        .insert([{
          user_id: user.id,
          mood,
          triggers: triggers.trim(),
          notes: notes.trim(),
          created_at: new Date().toISOString()
        }]);
      
      if (!error) {
        onSave();
      }
    } catch (err) {
      console.error('Error saving mood entry:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Mood Selection */}
      <div>
        <label className="block text-white text-sm font-medium mb-3">
          How are you feeling? ({mood}/5)
        </label>
        <div className="flex justify-between items-center gap-2">
          {moods.map((moodOption) => (
            <button
              key={moodOption.value}
              onClick={() => setMood(moodOption.value)}
              className={`flex flex-col items-center p-2 rounded-lg transition-all duration-300 ${
                mood === moodOption.value
                  ? 'bg-primary/30 border-2 border-primary'
                  : 'bg-surface/30 border-2 border-transparent hover:border-white/20'
              }`}
            >
              <span className="text-2xl mb-1">{moodOption.emoji}</span>
              <span className={`text-xs ${moodOption.color}`}>
                {moodOption.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Triggers */}
      <div>
        <label className="block text-white text-sm font-medium mb-2">
          What triggered this mood? (optional)
        </label>
        <input
          type="text"
          value={triggers}
          onChange={(e) => setTriggers(e.target.value)}
          placeholder="e.g., work stress, lack of sleep, good news"
          className="w-full bg-surface/50 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-text-secondary text-sm focus:outline-none focus:border-primary"
        />
      </div>

      {/* Notes */}
      <div>
        <label className="block text-white text-sm font-medium mb-2">
          Additional notes (optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="How was your day? What's on your mind?"
          rows={3}
          className="w-full bg-surface/50 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-text-secondary text-sm focus:outline-none focus:border-primary resize-none"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 bg-primary hover:bg-blue-600 disabled:opacity-50 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Entry'}
        </button>
        <button
          onClick={onCancel}
          className="bg-surface/50 hover:bg-surface text-text-secondary hover:text-white font-medium py-2 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2"
        >
          <X className="w-4 h-4" />
          Cancel
        </button>
      </div>
    </div>
  );
};

export default MoodInput;