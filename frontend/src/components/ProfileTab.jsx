import React, { useState } from 'react';
import { ShieldCheck, Eye, Heart, MessageSquare, Image, Upload, Settings, BellRing, Sparkles } from 'lucide-react';

function ProfileTab({ profile, onUpdateProfile }) {
  const [savingSettings, setSavingSettings] = useState(false);

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  const galleryImages = [
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=300",
    "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300",
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=300"
  ];

  const handleToggleSetting = async (settingKey) => {
    setSavingSettings(true);
    const updatedSettings = {
      ...profile.settings,
      [settingKey]: !profile.settings[settingKey]
    };

    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: updatedSettings })
      });
      const data = await res.json();
      if (data.status === 'success') {
        onUpdateProfile();
      }
    } catch (e) {
      console.error("Error saving profile setting", e);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleUploadPhoto = () => {
    alert("Premium Upload: Select an image file to upload. High-resolution files are optimized for Elite members.");
  };

  return (
    <div className="flex flex-col gap-6 pb-6">
      
      {/* Top User Card info */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
        
        {/* Verification badge */}
        <div className="absolute top-4 right-4 flex items-center gap-1 bg-emerald-50 border border-emerald-100 rounded-full px-2.5 py-0.5 shadow-sm">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 fill-white" />
          <span className="text-[9px] font-black text-emerald-600 uppercase tracking-wider">Elite Verified</span>
        </div>

        {/* Profile Avatar */}
        <div className="relative mb-4 mt-2">
          <div className="w-24 h-24 rounded-full p-1 border-2 border-emerald-500 shadow-lg">
            <img 
              src={profile.avatar} 
              alt={profile.name} 
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>

        <h2 className="text-xl font-black text-slate-800 tracking-tight leading-tight">{profile.name}, {profile.age}</h2>
        <p className="text-xs text-slate-400 font-semibold mt-0.5">{profile.profession}</p>

        {/* Membership Badge */}
        <span className="mt-3.5 bg-slate-900 text-white font-black text-[9px] px-3.5 py-1 rounded-full uppercase tracking-widest flex items-center gap-1 shadow-sm">
          <Sparkles className="w-3 h-3 text-emerald-400 fill-current" />
          {profile.membership}
        </span>
      </div>

      {/* Stats Dashboard Grid */}
      <div className="grid grid-cols-3 gap-3">
        {/* Stat 1: Matches */}
        <div className="bg-white border border-slate-100 rounded-2xl p-3 flex flex-col items-center justify-center shadow-xs">
          <MessageSquare className="w-4 h-4 text-emerald-500 mb-1" />
          <span className="text-base font-black text-slate-800">{profile.matchesCount}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Matches</span>
        </div>

        {/* Stat 2: Views */}
        <div className="bg-white border border-slate-100 rounded-2xl p-3 flex flex-col items-center justify-center shadow-xs">
          <Eye className="w-4 h-4 text-slate-600 mb-1" />
          <span className="text-base font-black text-slate-800">{profile.profileViews}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Views</span>
        </div>

        {/* Stat 3: Likes */}
        <div className="bg-white border border-slate-100 rounded-2xl p-3 flex flex-col items-center justify-center shadow-xs">
          <Heart className="w-4 h-4 text-rose-500 mb-1" />
          <span className="text-base font-black text-slate-800">{profile.likesReceived}</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Likes</span>
        </div>
      </div>

      {/* Trust Score Panel */}
      <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm">
        <div className="flex justify-between items-center mb-2.5">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Profile Trust Score</span>
          <span className="text-xs font-black text-emerald-500">{profile.trustScore}% Verified</span>
        </div>
        {/* Progress bar */}
        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200/50 shadow-inner">
          <div 
            className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
            style={{ width: `${profile.trustScore}%` }}
          ></div>
        </div>
      </div>

      {/* Elite Control Settings */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-1.5">
          <Settings className="w-3.5 h-3.5" />
          Elite Settings
        </h3>
        
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm divide-y divide-slate-100">
          
          {/* Toggle 1: Ghost Mode */}
          <div className="flex justify-between items-center pb-4">
            <div className="text-left max-w-[200px]">
              <h4 className="text-xs font-bold text-slate-800 leading-tight">Invisible Ghost Mode</h4>
              <p className="text-[10px] text-slate-400 font-light mt-1">Hide your profile from public searches and swipe deck.</p>
            </div>
            
            <button 
              onClick={() => handleToggleSetting('ghostMode')}
              disabled={savingSettings}
              className={`w-11 h-6 rounded-full transition-all relative ${
                profile.settings.ghostMode ? 'bg-emerald-500 shadow-inner' : 'bg-slate-200'
              }`}
            >
              <span className={`absolute top-0.5 bg-white w-5 h-5 rounded-full shadow-md transition-all ${
                profile.settings.ghostMode ? 'left-[22px]' : 'left-[2px]'
              }`}></span>
            </button>
          </div>

          {/* Toggle 2: Elite Matchmaking */}
          <div className="flex justify-between items-center py-4">
            <div className="text-left max-w-[200px]">
              <h4 className="text-xs font-bold text-slate-800 leading-tight">Elite Matchmaking</h4>
              <p className="text-[10px] text-slate-400 font-light mt-1">Filter discovery deck to show verified top-tier members only.</p>
            </div>
            
            <button 
              onClick={() => handleToggleSetting('eliteMatchmaking')}
              disabled={savingSettings}
              className={`w-11 h-6 rounded-full transition-all relative ${
                profile.settings.eliteMatchmaking ? 'bg-emerald-500 shadow-inner' : 'bg-slate-200'
              }`}
            >
              <span className={`absolute top-0.5 bg-white w-5 h-5 rounded-full shadow-md transition-all ${
                profile.settings.eliteMatchmaking ? 'left-[22px]' : 'left-[2px]'
              }`}></span>
            </button>
          </div>

          {/* Toggle 3: Notification Sounds */}
          <div className="flex justify-between items-center pt-4">
            <div className="text-left max-w-[200px]">
              <h4 className="text-xs font-bold text-slate-800 leading-tight">Premium Audio Alerts</h4>
              <p className="text-[10px] text-slate-400 font-light mt-1">Receive sound alerts for matches and live lounge streams.</p>
            </div>
            
            <button 
              onClick={() => handleToggleSetting('notificationSound')}
              disabled={savingSettings}
              className={`w-11 h-6 rounded-full transition-all relative ${
                profile.settings.notificationSound ? 'bg-emerald-500 shadow-inner' : 'bg-slate-200'
              }`}
            >
              <span className={`absolute top-0.5 bg-white w-5 h-5 rounded-full shadow-md transition-all ${
                profile.settings.notificationSound ? 'left-[22px]' : 'left-[2px]'
              }`}></span>
            </button>
          </div>

        </div>
      </div>

      {/* Gallery Section */}
      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-center pl-1">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <Image className="w-3.5 h-3.5" />
            Media Gallery
          </h3>
          <button 
            onClick={handleUploadPhoto}
            className="text-xs font-black text-emerald-500 flex items-center gap-1 hover:text-emerald-600 transition-all active:scale-95"
          >
            <Upload className="w-3 h-3 stroke-[3]" />
            <span>Add</span>
          </button>
        </div>
        
        {/* Images Grid */}
        <div className="grid grid-cols-3 gap-2.5">
          {galleryImages.map((img, i) => (
            <div key={i} className="aspect-square rounded-2xl overflow-hidden border border-slate-100 shadow-sm relative group cursor-pointer">
              <img 
                src={img} 
                alt={`Gallery ${i}`} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          ))}
          {/* Add visual spot */}
          <div 
            onClick={handleUploadPhoto}
            className="aspect-square rounded-2xl border-2 border-dashed border-slate-200 hover:border-slate-350 flex flex-col items-center justify-center gap-1.5 bg-slate-100/50 cursor-pointer active:scale-95 transition-all text-slate-400 hover:text-slate-500"
          >
            <Upload className="w-5 h-5" />
            <span className="text-[10px] font-black uppercase tracking-wider">Upload</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfileTab;
