import React, { useState, useEffect } from 'react';
import { Heart, X, Star, MapPin, CheckCircle, ShieldCheck, Sparkles } from 'lucide-react';

function DiscoveryTab({ onMatchMade, onActionCost, wallet }) {
  const [profiles, setProfiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState(null); // 'left', 'right', 'up'
  const [matchData, setMatchData] = useState(null); // stores match modal info
  const [messageInput, setMessageInput] = useState("");

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    try {
      const res = await fetch('/api/profiles');
      const data = await res.json();
      setProfiles(data);
      setCurrentIndex(0);
    } catch (e) {
      console.error("Error fetching discovery profiles", e);
    }
  };

  const handleAction = async (type) => {
    if (currentIndex >= profiles.length) return;
    const currentProfile = profiles[currentIndex];

    // Animating the card exit
    setSwipeDirection(type);

    setTimeout(async () => {
      try {
        const res = await fetch('/api/like', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profileId: currentProfile.id, type })
        });
        const result = await res.json();
        
        if (result.matched) {
          setMatchData(result.match);
          onMatchMade();
        }
        
        if (type === 'superlike') {
          onActionCost(); // Refresh wallet balance
        }

        // Move to the next profile
        setCurrentIndex(prev => prev + 1);
        setSwipeDirection(null);
      } catch (e) {
        console.error("Error sending swipe action", e);
        setSwipeDirection(null);
      }
    }, 400); // match animation duration
  };

  const handleSendMatchMessage = async () => {
    if (!messageInput.trim() || !matchData) return;
    try {
      await fetch(`/api/matches/${matchData.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: messageInput })
      });
      setMessageInput("");
      setMatchData(null);
      onMatchMade(); // Trigger refresh on App level
    } catch (e) {
      console.error("Error sending match message", e);
    }
  };

  if (currentIndex >= profiles.length && profiles.length > 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
        <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-6 border border-emerald-100 shadow-inner">
          <Sparkles className="w-10 h-10 text-emerald-500 animate-pulse" />
        </div>
        <h3 className="text-xl font-bold text-slate-800">You've seen everyone!</h3>
        <p className="text-slate-500 text-sm mt-2 max-w-xs leading-relaxed">
          OmniDate matchmakers are curating new elite profiles for you. Check back shortly.
        </p>
        <button 
          onClick={fetchProfiles}
          className="mt-8 bg-slate-800 hover:bg-slate-900 text-white font-semibold py-3 px-8 rounded-full shadow-lg transition-all active:scale-95 text-sm uppercase tracking-wider"
        >
          Refresh Feed
        </button>
      </div>
    );
  }

  const currentProfile = profiles[currentIndex];

  return (
    <div className="relative w-full h-[74vh] flex flex-col justify-between">
      
      {/* Cards Stack */}
      <div className="relative w-full flex-1 flex justify-center items-center">
        {currentProfile && (
          <div 
            className={`relative w-full h-full max-h-[500px] rounded-3xl overflow-hidden shadow-2xl transition-all duration-300 transform select-none ${
              swipeDirection === 'left' ? '-translate-x-[150%] rotate-[-20deg] opacity-0' :
              swipeDirection === 'right' ? 'translate-x-[150%] rotate-[20deg] opacity-0' :
              swipeDirection === 'up' ? '-translate-y-[150%] opacity-0 scale-90' :
              'translate-x-0 rotate-0 opacity-100 scale-100'
            }`}
          >
            {/* Main Image */}
            <img 
              src={currentProfile.images[0]} 
              alt={currentProfile.name}
              className="w-full h-full object-cover absolute top-0 left-0 pointer-events-none"
            />
            
            {/* Visual Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent pointer-events-none"></div>

            {/* Top Tier Badge */}
            <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-slate-950/40 backdrop-blur-md border border-white/20 rounded-full py-1 px-3.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] font-black text-white tracking-widest uppercase">{currentProfile.tier}</span>
            </div>

            <div className="absolute top-4 right-4 bg-emerald-500 text-white font-black text-xs py-1 px-2.5 rounded-full shadow-md">
              {currentProfile.matchScore}% Match
            </div>

            {/* Profile Info Card Footer */}
            <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col gap-2 text-white pointer-events-none">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-white m-0 p-0 tracking-tight">{currentProfile.name}, {currentProfile.age}</h2>
                <CheckCircle className="w-5 h-5 text-emerald-400 fill-white" />
              </div>
              <p className="text-xs font-semibold text-emerald-300 tracking-wide">{currentProfile.profession}</p>
              
              <p className="text-xs text-slate-200 mt-1 line-clamp-2 leading-relaxed font-light">
                "{currentProfile.bio}"
              </p>

              {/* Interests tag list */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {currentProfile.interests.map((int, i) => (
                  <span key={i} className="text-[10px] font-medium bg-white/10 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/5">
                    {int}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-1 text-[11px] text-slate-300 font-light mt-3">
                <MapPin className="w-3 h-3 text-rose-400" />
                <span>{currentProfile.location}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Swipe Control Buttons */}
      <div className="flex justify-center items-center gap-6 py-4">
        {/* Pass Button */}
        <button 
          onClick={() => handleAction('left')}
          className="w-14 h-14 bg-white hover:bg-slate-50 text-rose-500 rounded-full flex items-center justify-center shadow-lg border border-slate-100 transition-all duration-200 active:scale-90 hover:scale-105"
        >
          <X className="w-6 h-6 stroke-[3]" />
        </button>

        {/* Super Like Button */}
        <button 
          onClick={() => handleAction('up')}
          className="w-12 h-12 bg-white hover:bg-slate-50 text-amber-500 rounded-full flex items-center justify-center shadow-lg border border-slate-100 transition-all duration-200 active:scale-90 hover:scale-105"
        >
          <Star className="w-5 h-5 fill-current" />
        </button>

        {/* Like Button */}
        <button 
          onClick={() => handleAction('right')}
          className="w-14 h-14 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-200 transition-all duration-200 active:scale-90 hover:scale-105 animate-heart-pulse"
        >
          <Heart className="w-6 h-6 fill-current" />
        </button>
      </div>

      {/* Full-Screen Match Modal */}
      {matchData && (
        <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 transition-all duration-300">
          
          <div className="text-center flex flex-col items-center gap-2 mb-8 animate-bounce">
            <Sparkles className="w-12 h-12 text-emerald-400 animate-spin" />
            <h2 className="text-3xl font-black text-white tracking-wider">IT'S AN OMNI MATCH!</h2>
            <p className="text-emerald-400 text-sm font-semibold tracking-widest uppercase">Luxury connection unlocked</p>
          </div>

          {/* Avatars Side by Side */}
          <div className="flex items-center gap-6 mb-10">
            {/* User Avatar */}
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150" 
                alt="You" 
                className="w-24 h-24 rounded-full border-4 border-white object-cover shadow-2xl"
              />
              <span className="absolute bottom-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">YOU</span>
            </div>
            
            {/* Hearts Indicator */}
            <Heart className="w-8 h-8 text-rose-500 fill-current animate-pulse" />

            {/* Match Avatar */}
            <div className="relative">
              <img 
                src={matchData.avatar} 
                alt={matchData.name} 
                className="w-24 h-24 rounded-full border-4 border-emerald-400 object-cover shadow-2xl"
              />
              <span className="absolute bottom-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">{matchData.tier}</span>
            </div>
          </div>

          <p className="text-slate-300 text-sm text-center max-w-xs leading-relaxed mb-6">
            You and <span className="text-white font-bold">{matchData.name}</span> have liked each other. Send a premium icebreaker now!
          </p>

          {/* Icebreaker input */}
          <div className="w-full max-w-sm flex flex-col gap-3">
            <input 
              type="text" 
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder={`Send a high-end note to ${matchData.name}...`}
              className="w-full bg-slate-900 border border-slate-800 text-white rounded-full py-3.5 px-6 text-sm focus:outline-none focus:border-emerald-500 transition-all placeholder:text-slate-500"
            />
            
            <button 
              onClick={handleSendMatchMessage}
              disabled={!messageInput.trim()}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold py-3.5 rounded-full shadow-lg shadow-emerald-800/30 transition-all text-sm uppercase tracking-wider active:scale-95"
            >
              Send Premium Note
            </button>

            <button 
              onClick={() => setMatchData(null)}
              className="w-full bg-transparent hover:bg-white/5 text-slate-400 font-semibold py-3 rounded-full transition-all text-xs uppercase tracking-widest mt-2"
            >
              Keep Discovering
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DiscoveryTab;
