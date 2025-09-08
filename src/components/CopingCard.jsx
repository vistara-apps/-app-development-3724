import React from 'react';
import { Heart, Lock, Clock } from 'lucide-react';

const CopingCard = ({ mechanism, isFavorite, onToggleFavorite, onClick, isLocked }) => {
  const typeIcons = {
    breathing: '🫁',
    mindfulness: '🧘',
    relaxation: '😌',
    affirmation: '💪',
    meditation: '🕯️'
  };

  return (
    <div 
      onClick={() => onClick(mechanism)}
      className="glass-effect rounded-lg p-4 cursor-pointer hover:bg-white/5 transition-all duration-300 group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
            <span className="text-lg">{typeIcons[mechanism.type] || '🧠'}</span>
          </div>
          <div>
            <h3 className="text-white font-medium group-hover:text-primary transition-colors duration-300">
              {mechanism.name}
            </h3>
            <p className="text-text-secondary text-sm capitalize">{mechanism.type}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {mechanism.is_premium && (
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
              {isLocked ? <Lock className="w-3 h-3" /> : <span>💎</span>}
              <span>Premium</span>
            </div>
          )}
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(mechanism.id);
            }}
            className={`p-1 rounded-full transition-colors duration-300 ${
              isFavorite 
                ? 'text-red-400 hover:text-red-300' 
                : 'text-text-secondary hover:text-red-400'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
      
      <p className="text-text-secondary text-sm mb-3">{mechanism.description}</p>
      
      <div className="flex items-center gap-2 text-text-secondary text-xs">
        <Clock className="w-3 h-3" />
        <span>2-5 minutes</span>
        {isLocked && (
          <span className="text-primary">• Tap to unlock</span>
        )}
      </div>
    </div>
  );
};

export default CopingCard;