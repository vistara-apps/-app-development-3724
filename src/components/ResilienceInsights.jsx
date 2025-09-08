import React, { useState, useEffect } from 'react';
import { TrendingUp, Brain, Calendar, Target } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { supabase } from '../lib/supabase';

const ResilienceInsights = ({ user }) => {
  const [moodData, setMoodData] = useState([]);
  const [stats, setStats] = useState({
    averageMood: 0,
    totalEntries: 0,
    moodTrend: 0,
    streakDays: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInsightsData();
  }, [user]);

  const loadInsightsData = async () => {
    if (!user) return;
    
    try {
      const { data: entries, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (!error && entries) {
        processInsightsData(entries);
      }
    } catch (err) {
      console.error('Error loading insights:', err);
    } finally {
      setLoading(false);
    }
  };

  const processInsightsData = (entries) => {
    if (entries.length === 0) {
      setLoading(false);
      return;
    }

    // Calculate basic stats
    const totalEntries = entries.length;
    const averageMood = entries.reduce((sum, entry) => sum + entry.mood, 0) / totalEntries;
    
    // Calculate trend (last 7 days vs previous 7 days)
    const last7Days = entries.slice(0, 7);
    const previous7Days = entries.slice(7, 14);
    const recentAverage = last7Days.length > 0 
      ? last7Days.reduce((sum, entry) => sum + entry.mood, 0) / last7Days.length 
      : 0;
    const previousAverage = previous7Days.length > 0 
      ? previous7Days.reduce((sum, entry) => sum + entry.mood, 0) / previous7Days.length 
      : recentAverage;
    const moodTrend = recentAverage - previousAverage;

    // Calculate streak (consecutive days with entries)
    let streakDays = 0;
    const today = new Date();
    const sortedEntries = [...entries].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    for (let i = 0; i < sortedEntries.length; i++) {
      const entryDate = new Date(sortedEntries[i].created_at);
      const daysDiff = Math.floor((today - entryDate) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === i) {
        streakDays++;
      } else {
        break;
      }
    }

    setStats({
      averageMood: Math.round(averageMood * 10) / 10,
      totalEntries,
      moodTrend: Math.round(moodTrend * 10) / 10,
      streakDays
    });

    // Prepare chart data (last 14 days)
    const last14Days = entries.slice(0, 14).reverse();
    const chartData = last14Days.map((entry, index) => ({
      day: new Date(entry.created_at).toLocaleDateString('en-US', { weekday: 'short' }),
      mood: entry.mood,
      date: entry.created_at
    }));

    setMoodData(chartData);
  };

  const getInsightMessage = () => {
    if (stats.totalEntries < 3) {
      return "Keep logging your moods to see personalized insights!";
    }
    
    if (stats.moodTrend > 0.5) {
      return "🎉 Your mood has been trending upward! Keep up the great work.";
    } else if (stats.moodTrend < -0.5) {
      return "💙 Your mood has been lower lately. Consider using more coping mechanisms.";
    } else {
      return "📊 Your mood has been stable. Consistency is a sign of good emotional regulation.";
    }
  };

  const ResilienceScore = () => {
    // Simple resilience score based on consistency, average mood, and trend
    const consistencyScore = Math.min(stats.streakDays * 10, 40);
    const moodScore = (stats.averageMood / 5) * 30;
    const trendScore = Math.max(0, stats.moodTrend * 10 + 15);
    const totalScore = Math.min(Math.round(consistencyScore + moodScore + trendScore), 100);
    
    return (
      <div className="glass-effect rounded-lg p-6">
        <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-accent" />
          Resilience Score
        </h3>
        
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-4">
            <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="url(#gradient)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(totalScore / 100) * 251.2} 251.2`}
                className="transition-all duration-1000"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">{totalScore}</span>
            </div>
          </div>
          
          <p className="text-text-secondary text-sm">
            {totalScore >= 80 ? 'Excellent resilience!' :
             totalScore >= 60 ? 'Good emotional stability' :
             totalScore >= 40 ? 'Building resilience' :
             'Keep practicing!'}
          </p>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="text-center text-text-secondary py-12">
        <Brain className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>Analyzing your emotional patterns...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-medium text-white mb-2">Resilience Insights</h2>
        <p className="text-text-secondary text-sm">Understand your emotional patterns</p>
      </div>

      {stats.totalEntries === 0 ? (
        <div className="text-center text-text-secondary py-12">
          <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>Start logging your moods to see insights here!</p>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-effect rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-accent mb-1">
                {stats.averageMood}/5
              </div>
              <div className="text-text-secondary text-sm">Average Mood</div>
            </div>
            
            <div className="glass-effect rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {stats.streakDays}
              </div>
              <div className="text-text-secondary text-sm">Day Streak</div>
            </div>
            
            <div className="glass-effect rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-400 mb-1">
                {stats.totalEntries}
              </div>
              <div className="text-text-secondary text-sm">Total Entries</div>
            </div>
            
            <div className="glass-effect rounded-lg p-4 text-center">
              <div className={`text-2xl font-bold mb-1 ${
                stats.moodTrend > 0 ? 'text-green-400' : 
                stats.moodTrend < 0 ? 'text-red-400' : 'text-yellow-400'
              }`}>
                {stats.moodTrend > 0 ? '+' : ''}{stats.moodTrend}
              </div>
              <div className="text-text-secondary text-sm">Trend</div>
            </div>
          </div>

          {/* Resilience Score */}
          <ResilienceScore />

          {/* Mood Chart */}
          {moodData.length > 1 && (
            <div className="glass-effect rounded-lg p-6">
              <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Mood Trend (Last 14 Days)
              </h3>
              
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={moodData}>
                    <XAxis 
                      dataKey="day" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#9ca3af', fontSize: 12 }}
                    />
                    <YAxis 
                      domain={[1, 5]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#9ca3af', fontSize: 12 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="mood" 
                      stroke="url(#chartGradient)" 
                      strokeWidth={3}
                      dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
                    />
                    <defs>
                      <linearGradient id="chartGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#3b82f6" />
                      </linearGradient>
                    </defs>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Insight Message */}
          <div className="glass-effect rounded-lg p-6">
            <h3 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
              <Brain className="w-5 h-5 text-accent" />
              Personal Insight
            </h3>
            <p className="text-text-secondary">{getInsightMessage()}</p>
          </div>
        </>
      )}
    </div>
  );
};

export default ResilienceInsights;