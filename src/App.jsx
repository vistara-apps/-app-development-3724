import React, { useState, useEffect } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import AppShell from './components/AppShell';
import MoodJournal from './components/MoodJournal';
import CopingLibrary from './components/CopingLibrary';
import ResilienceInsights from './components/ResilienceInsights';
import { supabase } from './lib/supabase';

function App() {
  const [activeTab, setActiveTab] = useState('journal');
  const [user, setUser] = useState(null);
  const { address, isConnected } = useAccount();

  useEffect(() => {
    if (isConnected && address) {
      // Create or get user profile
      const initUser = async () => {
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('wallet_address', address)
          .single();

        if (error && error.code === 'PGRST116') {
          // User doesn't exist, create new user
          const { data: newUser, error: createError } = await supabase
            .from('users')
            .insert([
              { 
                wallet_address: address,
                created_at: new Date().toISOString()
              }
            ])
            .select()
            .single();

          if (!createError) {
            setUser(newUser);
          }
        } else if (!error) {
          setUser(data);
        }
      };

      initUser();
    }
  }, [address, isConnected]);

  return (
    <AppShell>
      <div className="max-w-md w-full mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-semibold text-white mb-2">EmotiBuild</h1>
            <p className="text-text-secondary text-sm">Build resilience, one emotion at a time</p>
          </div>
          <ConnectButton />
        </div>

        {isConnected ? (
          <>
            {/* Navigation */}
            <div className="glass-effect rounded-lg p-1 flex space-x-1">
              <button
                onClick={() => setActiveTab('journal')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-300 ${
                  activeTab === 'journal'
                    ? 'bg-primary text-white'
                    : 'text-text-secondary hover:text-white'
                }`}
              >
                Journal
              </button>
              <button
                onClick={() => setActiveTab('coping')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-300 ${
                  activeTab === 'coping'
                    ? 'bg-primary text-white'
                    : 'text-text-secondary hover:text-white'
                }`}
              >
                Coping
              </button>
              <button
                onClick={() => setActiveTab('insights')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-300 ${
                  activeTab === 'insights'
                    ? 'bg-primary text-white'
                    : 'text-text-secondary hover:text-white'
                }`}
              >
                Insights
              </button>
            </div>

            {/* Content */}
            <div className="animate-fade-in">
              {activeTab === 'journal' && <MoodJournal user={user} />}
              {activeTab === 'coping' && <CopingLibrary user={user} />}
              {activeTab === 'insights' && <ResilienceInsights user={user} />}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <h2 className="text-xl font-medium text-white mb-4">Welcome to EmotiBuild</h2>
            <p className="text-text-secondary mb-6">Connect your wallet to start tracking your emotions and building resilience.</p>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default App;