import React, { useState, useEffect } from 'react';
import DiscoveryTab from './components/DiscoveryTab';
import LiveTab from './components/LiveTab';
import MatchesTab from './components/MatchesTab';
import WalletTab from './components/WalletTab';
import ProfileTab from './components/ProfileTab';
import { Flame, Radio, MessageSquare, CreditCard, User, Sparkles } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('discovery');
  const [userProfile, setUserProfile] = useState(null);
  const [matches, setMatches] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  // Initial Fetches
  useEffect(() => {
    fetchProfile();
    fetchMatches();
    fetchWallet();
  }, []);

  // Poll for Match Updates / Bot Responses
  useEffect(() => {
    const interval = setInterval(() => {
      fetchMatches();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Calculate unread count whenever matches change
  useEffect(() => {
    const count = matches.filter(m => m.unread).length;
    setUnreadCount(count);
  }, [matches]);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile');
      const data = await res.json();
      setUserProfile(data);
    } catch (e) {
      console.error("Error fetching profile", e);
    }
  };

  const fetchMatches = async () => {
    try {
      const res = await fetch('/api/matches');
      const data = await res.json();
      setMatches(data);
    } catch (e) {
      console.error("Error fetching matches", e);
    }
  };

  const fetchWallet = async () => {
    try {
      const res = await fetch('/api/wallet');
      const data = await res.json();
      setWallet(data);
    } catch (e) {
      console.error("Error fetching wallet", e);
    }
  };

  // Switch tabs
  const renderTabContent = () => {
    switch (activeTab) {
      case 'discovery':
        return <DiscoveryTab onMatchMade={fetchMatches} onActionCost={() => {
          // deduct points for superlike if needed
          fetchWallet();
        }} wallet={wallet} />;
      case 'live':
        return <LiveTab />;
      case 'matches':
        return <MatchesTab matches={matches} onUpdateMessages={fetchMatches} />;
      case 'wallet':
        return <WalletTab wallet={wallet} onUpdateWallet={fetchWallet} />;
      case 'profile':
        return <ProfileTab profile={userProfile} onUpdateProfile={fetchProfile} />;
      default:
        return <DiscoveryTab onMatchMade={fetchMatches} wallet={wallet} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800 font-sans antialiased max-w-md mx-auto shadow-2xl relative border-x border-slate-200">
      
      {/* Top Glassmorphic Navigation Header */}
      <header className="sticky top-0 z-50 glassmorphism flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-emerald-500 animate-pulse" />
          <h1 className="text-2xl font-black tracking-tight text-slate-800 m-0 p-0 flex items-center">
            Omni<span className="text-emerald-500">Date</span>
          </h1>
        </div>
        
        {/* Live User Badge */}
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-semibold text-emerald-600 tracking-wide uppercase">4.8k Live</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 pb-24 overflow-y-auto px-4 pt-4 no-scrollbar">
        {renderTabContent()}
      </main>

      {/* Bottom Fixed Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto glassmorphism border-t border-slate-100 py-3 px-6 flex justify-between items-center z-50 shadow-lg rounded-t-3xl">
        
        {/* Tab 1: Discovery */}
        <button 
          onClick={() => setActiveTab('discovery')}
          className={`flex flex-col items-center justify-center gap-1 transition-all active:scale-95 duration-200 relative ${
            activeTab === 'discovery' ? 'text-emerald-500 scale-105' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Flame className={`w-6 h-6 ${activeTab === 'discovery' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold tracking-wide uppercase">Discover</span>
        </button>

        {/* Tab 2: Live */}
        <button 
          onClick={() => setActiveTab('live')}
          className={`flex flex-col items-center justify-center gap-1 transition-all active:scale-95 duration-200 relative ${
            activeTab === 'live' ? 'text-emerald-500 scale-105' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="relative">
            <Radio className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border border-white animate-ping"></span>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border border-white"></span>
          </div>
          <span className="text-[10px] font-bold tracking-wide uppercase">Live</span>
        </button>

        {/* Tab 3: Matches */}
        <button 
          onClick={() => setActiveTab('matches')}
          className={`flex flex-col items-center justify-center gap-1 transition-all active:scale-95 duration-200 relative ${
            activeTab === 'matches' ? 'text-emerald-500 scale-105' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="relative">
            <MessageSquare className={`w-6 h-6 ${activeTab === 'matches' ? 'fill-current' : ''}`} />
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-[9px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                {unreadCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold tracking-wide uppercase">Matches</span>
        </button>

        {/* Tab 4: Wallet */}
        <button 
          onClick={() => setActiveTab('wallet')}
          className={`flex flex-col items-center justify-center gap-1 transition-all active:scale-95 duration-200 relative ${
            activeTab === 'wallet' ? 'text-emerald-500 scale-105' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <CreditCard className={`w-6 h-6 ${activeTab === 'wallet' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold tracking-wide uppercase">Wallet</span>
        </button>

        {/* Tab 5: Profile */}
        <button 
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center gap-1 transition-all active:scale-95 duration-200 relative ${
            activeTab === 'profile' ? 'text-emerald-500 scale-105' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <User className={`w-6 h-6 ${activeTab === 'profile' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold tracking-wide uppercase">Profile</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
