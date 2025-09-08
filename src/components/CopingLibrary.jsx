import React, { useState, useEffect } from 'react';
import { Heart, Lock, Star, Clock } from 'lucide-react';
import CopingCard from './CopingCard';
import Modal from './Modal';
import { supabase } from '../lib/supabase';
import { usePaymentContext } from '../hooks/usePaymentContext';

const CopingLibrary = ({ user }) => {
  const [mechanisms, setMechanisms] = useState([]);
  const [selectedMechanism, setSelectedMechanism] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [filter, setFilter] = useState('all');
  const [showPaywall, setShowPaywall] = useState(false);
  const [unlockedPremium, setUnlockedPremium] = useState(false);
  const { createSession } = usePaymentContext();

  useEffect(() => {
    loadMechanisms();
    loadFavorites();
  }, [user]);

  const loadMechanisms = async () => {
    try {
      const { data, error } = await supabase
        .from('coping_mechanisms')
        .select('*');
      
      if (!error) {
        setMechanisms(data || []);
      }
    } catch (err) {
      console.error('Error loading mechanisms:', err);
    }
  };

  const loadFavorites = async () => {
    if (!user) return;
    
    const stored = localStorage.getItem(`favorites_${user.id}`);
    if (stored) {
      setFavorites(JSON.parse(stored));
    }
  };

  const toggleFavorite = (mechanismId) => {
    const newFavorites = favorites.includes(mechanismId)
      ? favorites.filter(id => id !== mechanismId)
      : [...favorites, mechanismId];
    
    setFavorites(newFavorites);
    localStorage.setItem(`favorites_${user.id}`, JSON.stringify(newFavorites));
  };

  const handleMechanismClick = (mechanism) => {
    if (mechanism.is_premium && !unlockedPremium) {
      setSelectedMechanism(mechanism);
      setShowPaywall(true);
    } else {
      setSelectedMechanism(mechanism);
    }
  };

  const handlePremiumUnlock = async () => {
    try {
      await createSession();
      setUnlockedPremium(true);
      setShowPaywall(false);
      // The mechanism is already selected, just close the paywall
    } catch (error) {
      console.error('Payment failed:', error);
      alert('Payment failed. Please try again.');
    }
  };

  const filteredMechanisms = mechanisms.filter(mechanism => {
    if (filter === 'free') return !mechanism.is_premium;
    if (filter === 'premium') return mechanism.is_premium;
    if (filter === 'favorites') return favorites.includes(mechanism.id);
    return true;
  });

  const categories = [
    { id: 'all', label: 'All', icon: '🧠' },
    { id: 'free', label: 'Free', icon: '🆓' },
    { id: 'premium', label: 'Premium', icon: '💎' },
    { id: 'favorites', label: 'Favorites', icon: '⭐' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-medium text-white mb-2">Coping Mechanisms</h2>
        <p className="text-text-secondary text-sm">Quick tools to manage difficult emotions</p>
      </div>

      {/* Categories */}
      <div className="glass-effect rounded-lg p-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setFilter(category.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                filter === category.id
                  ? 'bg-primary text-white'
                  : 'bg-surface/50 text-text-secondary hover:text-white hover:bg-surface'
              }`}
            >
              <span>{category.icon}</span>
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Premium Status */}
      {unlockedPremium && (
        <div className="glass-effect rounded-lg p-4 border border-accent/30">
          <div className="flex items-center gap-2 text-accent">
            <Star className="w-5 h-5" />
            <span className="font-medium">Premium Access Unlocked!</span>
          </div>
        </div>
      )}

      {/* Mechanisms Grid */}
      <div className="space-y-3">
        {filteredMechanisms.length === 0 ? (
          <div className="text-center text-text-secondary py-8">
            <Heart className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No mechanisms found for this filter.</p>
          </div>
        ) : (
          filteredMechanisms.map((mechanism) => (
            <CopingCard
              key={mechanism.id}
              mechanism={mechanism}
              isFavorite={favorites.includes(mechanism.id)}
              onToggleFavorite={toggleFavorite}
              onClick={handleMechanismClick}
              isLocked={mechanism.is_premium && !unlockedPremium}
            />
          ))
        )}
      </div>

      {/* Mechanism Detail Modal */}
      {selectedMechanism && !showPaywall && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedMechanism(null)}
          title={selectedMechanism.name}
        >
          <div className="space-y-4">
            <p className="text-text-secondary">{selectedMechanism.description}</p>
            
            <div className="bg-surface/50 rounded-lg p-4">
              <h4 className="text-white font-medium mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Instructions
              </h4>
              <p className="text-text-secondary text-sm leading-relaxed">
                {selectedMechanism.content}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => toggleFavorite(selectedMechanism.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors duration-300 ${
                  favorites.includes(selectedMechanism.id)
                    ? 'bg-accent/20 text-accent'
                    : 'bg-surface/50 text-text-secondary hover:text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${favorites.includes(selectedMechanism.id) ? 'fill-current' : ''}`} />
                {favorites.includes(selectedMechanism.id) ? 'Favorited' : 'Add to Favorites'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Premium Paywall Modal */}
      {showPaywall && selectedMechanism && (
        <Modal
          isOpen={true}
          onClose={() => {
            setShowPaywall(false);
            setSelectedMechanism(null);
          }}
          title="Premium Content"
        >
          <div className="space-y-4 text-center">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8 text-white" />
            </div>
            
            <h3 className="text-xl font-semibold text-white">Unlock Premium Coping Mechanisms</h3>
            
            <p className="text-text-secondary">
              Access advanced techniques like <strong>{selectedMechanism.name}</strong> and more with a small one-time payment.
            </p>
            
            <div className="bg-surface/50 rounded-lg p-4">
              <p className="text-2xl font-bold text-accent mb-1">$0.001</p>
              <p className="text-text-secondary text-sm">One-time unlock</p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={handlePremiumUnlock}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 hover:scale-105"
              >
                Unlock Premium
              </button>
              <button
                onClick={() => {
                  setShowPaywall(false);
                  setSelectedMechanism(null);
                }}
                className="bg-surface/50 hover:bg-surface text-text-secondary hover:text-white font-medium py-3 px-4 rounded-lg transition-colors duration-300"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CopingLibrary;