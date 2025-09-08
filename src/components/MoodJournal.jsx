import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Edit3 } from 'lucide-react';
import MoodInput from './MoodInput';
import { supabase } from '../lib/supabase';

const MoodJournal = ({ user }) => {
  const [showMoodInput, setShowMoodInput] = useState(false);
  const [recentEntries, setRecentEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecentEntries();
  }, [user]);

  const loadRecentEntries = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (!error) {
        setRecentEntries(data || []);
      }
    } catch (err) {
      console.error('Error loading entries:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMoodSaved = () => {
    setShowMoodInput(false);
    loadRecentEntries();
  };

  const getMoodEmoji = (mood) => {
    const moodMap = {
      1: '😢', 2: '😟', 3: '😐', 4: '😊', 5: '😄'
    };
    return moodMap[mood] || '😐';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-medium text-white mb-2">Daily Mood Journal</h2>
        <p className="text-text-secondary text-sm">Track your emotions and build self-awareness</p>
      </div>

      {/* Quick Mood Entry */}
      <div className="glass-effect rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-white">How are you feeling today?</h3>
          <Calendar className="w-5 h-5 text-text-secondary" />
        </div>
        
        {!showMoodInput ? (
          <button
            onClick={() => setShowMoodInput(true)}
            className="w-full bg-primary hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Log Your Mood
          </button>
        ) : (
          <MoodInput 
            user={user} 
            onSave={handleMoodSaved}
            onCancel={() => setShowMoodInput(false)}
          />
        )}
      </div>

      {/* Recent Entries */}
      <div className="glass-effect rounded-lg p-6">
        <h3 className="text-lg font-medium text-white mb-4">Recent Entries</h3>
        
        {loading ? (
          <div className="text-center text-text-secondary py-4">Loading...</div>
        ) : recentEntries.length === 0 ? (
          <div className="text-center text-text-secondary py-8">
            <Edit3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No entries yet. Start by logging your first mood!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentEntries.slice(0, 5).map((entry) => (
              <div 
                key={entry.id} 
                className="bg-surface/50 rounded-lg p-4 border border-white/10"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{getMoodEmoji(entry.mood)}</span>
                    <div>
                      <p className="text-white font-medium">Mood: {entry.mood}/5</p>
                      <p className="text-text-secondary text-sm">{formatDate(entry.created_at)}</p>
                    </div>
                  </div>
                </div>
                
                {entry.triggers && (
                  <div className="mb-2">
                    <p className="text-text-secondary text-sm mb-1">Triggers:</p>
                    <div className="flex flex-wrap gap-1">
                      {entry.triggers.split(',').map((trigger, index) => (
                        <span 
                          key={index}
                          className="bg-red-500/20 text-red-300 text-xs px-2 py-1 rounded-full"
                        >
                          {trigger.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {entry.notes && (
                  <p className="text-text-secondary text-sm">{entry.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MoodJournal;