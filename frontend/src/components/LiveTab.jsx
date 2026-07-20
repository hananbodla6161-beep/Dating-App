import React, { useState, useEffect, useRef } from 'react';
import { Radio, Users, Send, Gift, X, Sparkles, Volume2 } from 'lucide-react';

function LiveTab() {
  const [streams, setStreams] = useState([]);
  const [activeStream, setActiveStream] = useState(null);
  const [commentInput, setCommentInput] = useState("");
  const [giftAnimation, setGiftAnimation] = useState(false);
  const commentsEndRef = useRef(null);

  useEffect(() => {
    fetchStreams();
    const interval = setInterval(() => {
      fetchStreams();
    }, 2000); // refresh comments & viewers often
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeStream) {
      // Find the updated active stream details in the fetched streams
      const updated = streams.find(s => s.id === activeStream.id);
      if (updated) {
        setActiveStream(updated);
      }
    }
  }, [streams]);

  // Scroll to bottom of chat when new comments arrive
  useEffect(() => {
    if (activeStream) {
      commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeStream?.comments]);

  const fetchStreams = async () => {
    try {
      const res = await fetch('/api/live');
      const data = await res.json();
      setStreams(data);
    } catch (e) {
      console.error("Error fetching live streams", e);
    }
  };

  const handleSendComment = async () => {
    if (!commentInput.trim() || !activeStream) return;
    try {
      const res = await fetch(`/api/live/${activeStream.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: commentInput })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setCommentInput("");
        // Local append for instant feedback
        setActiveStream(prev => ({
          ...prev,
          comments: [...prev.comments, data.comment]
        }));
      }
    } catch (e) {
      console.error("Error sending comment", e);
    }
  };

  const handleSendGift = () => {
    setGiftAnimation(true);
    setTimeout(() => {
      setGiftAnimation(false);
    }, 2500);
  };

  return (
    <div className="flex flex-col gap-5 pb-6">
      <div>
        <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
          </span>
          OmniLive Broadcasters
        </h2>
        <p className="text-xs text-slate-500 mt-1">Connect with premium members in real-time audio & video lounges.</p>
      </div>

      {/* Streams Grid */}
      <div className="grid grid-cols-1 gap-4">
        {streams.map((stream) => (
          <div 
            key={stream.id}
            onClick={() => setActiveStream(stream)}
            className="group relative h-48 rounded-3xl overflow-hidden shadow-md cursor-pointer border border-slate-150 transition-all duration-200 active:scale-98 hover:shadow-lg"
          >
            {/* Cover image */}
            <img 
              src={stream.coverUrl} 
              alt={stream.title} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 pointer-events-none"
            />
            {/* Dark overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none"></div>

            {/* Live Indicator */}
            <div className="absolute top-3 left-3 bg-rose-500 text-white font-black text-[9px] px-2 py-0.5 rounded-md tracking-wider uppercase flex items-center gap-1.5 shadow-md">
              <Radio className="w-2.5 h-2.5 animate-pulse" />
              <span>Live</span>
            </div>

            {/* Viewers Counter */}
            <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-md text-white font-semibold text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Users className="w-3 h-3 text-slate-200" />
              <span>{stream.viewers}</span>
            </div>

            {/* Host Details */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center gap-3">
              <img 
                src={stream.avatar} 
                alt={stream.host} 
                className="w-10 h-10 rounded-full border-2 border-white object-cover"
              />
              <div className="text-white">
                <h4 className="text-sm font-bold m-0 p-0 leading-tight flex items-center gap-1.5">
                  {stream.host}
                  <Sparkles className="w-3 h-3 text-emerald-400 fill-current" />
                </h4>
                <p className="text-[11px] text-slate-200 line-clamp-1 mt-0.5 font-light">{stream.title}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Stream Viewer Modal */}
      {activeStream && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between max-w-md mx-auto relative shadow-2xl">
          
          {/* Stream Video Cover */}
          <div className="absolute inset-0 z-0">
            <img 
              src={activeStream.coverUrl} 
              alt={activeStream.title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90"></div>
          </div>

          {/* Stream Top Panel */}
          <div className="relative z-10 flex items-center justify-between p-4 bg-gradient-to-b from-black/80 to-transparent">
            <div className="flex items-center gap-2">
              <img 
                src={activeStream.avatar} 
                alt={activeStream.host} 
                className="w-10 h-10 rounded-full border-2 border-emerald-400 object-cover"
              />
              <div>
                <h3 className="text-sm font-black text-white leading-tight flex items-center gap-1">
                  {activeStream.host}
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400 fill-current" />
                </h3>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
                  <span className="text-[10px] text-slate-300 font-medium uppercase tracking-wider">{activeStream.viewers} watching</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-black/35 backdrop-blur-md p-2 rounded-full border border-white/10 text-white cursor-pointer active:scale-90 transition-all">
                <Volume2 className="w-4 h-4" />
              </div>
              <button 
                onClick={() => setActiveStream(null)}
                className="bg-black/35 backdrop-blur-md p-2 rounded-full border border-white/10 text-white cursor-pointer active:scale-90 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center Area: Stream Action animations */}
          <div className="relative z-10 flex-1 flex items-center justify-center pointer-events-none">
            {giftAnimation && (
              <div className="flex flex-col items-center gap-2 animate-bounce bg-emerald-500/90 border border-emerald-400 text-white px-5 py-3 rounded-2xl shadow-2xl backdrop-blur-md">
                <Gift className="w-10 h-10 animate-spin text-amber-200 fill-current" />
                <span className="text-xs font-black tracking-widest uppercase text-center">Alexander gifted Dom Pérignon! 🍾</span>
              </div>
            )}
          </div>

          {/* Bottom Area: Comments and Input */}
          <div className="relative z-10 p-4 bg-gradient-to-t from-black to-transparent flex flex-col gap-3">
            
            {/* Stream Title Info */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 mb-2">
              <h4 className="text-xs font-bold text-emerald-300 tracking-wider uppercase mb-1">Broadcasting Live</h4>
              <p className="text-xs text-white leading-relaxed font-light">{activeStream.title}</p>
            </div>

            {/* Comments Feed */}
            <div className="h-36 overflow-y-auto flex flex-col gap-2 no-scrollbar px-1">
              {activeStream.comments.map((comment) => (
                <div key={comment.id} className="flex items-start gap-2 bg-black/35 backdrop-blur-sm px-3 py-1.5 rounded-xl max-w-[85%] border border-white/5">
                  <span className="text-xs font-black text-emerald-400">{comment.user}:</span>
                  <span className="text-xs text-slate-200 font-light leading-snug">{comment.text}</span>
                </div>
              ))}
              <div ref={commentsEndRef} />
            </div>

            {/* Input fields */}
            <div className="flex items-center gap-2 pt-2 border-t border-white/10">
              {/* Gift Button */}
              <button 
                onClick={handleSendGift}
                className="bg-amber-500 hover:bg-amber-600 text-white p-3 rounded-full shadow-lg active:scale-90 transition-all"
              >
                <Gift className="w-5 h-5 fill-current" />
              </button>

              {/* Chat Input */}
              <input 
                type="text" 
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
                placeholder="Say something nice..."
                className="flex-1 bg-white/10 border border-white/15 text-white rounded-full py-2.5 px-4 text-xs focus:outline-none focus:border-emerald-400 placeholder:text-slate-400"
              />

              {/* Send Button */}
              <button 
                onClick={handleSendComment}
                disabled={!commentInput.trim()}
                className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white p-3 rounded-full shadow-lg active:scale-90 transition-all"
              >
                <Send className="w-4 h-4 fill-current" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LiveTab;
