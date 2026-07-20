import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Send, PhoneCall, CheckCircle, ShieldCheck } from 'lucide-react';

function MatchesTab({ matches, onUpdateMessages }) {
  const [activeChat, setActiveChat] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Sync active chat messages if list updates (e.g. from polling)
  useEffect(() => {
    if (activeChat) {
      const updatedChat = matches.find(m => m.id === activeChat.id);
      if (updatedChat) {
        setActiveChat(updatedChat);
      }
    }
  }, [matches]);

  // Scroll to bottom of chat
  useEffect(() => {
    if (activeChat) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeChat?.messages, isTyping]);

  const handleOpenChat = (match) => {
    setActiveChat(match);
    // Mark as read locally or server-side by fetching
    if (match.unread) {
      // Just clear unread locally first
      match.unread = false;
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !activeChat) return;

    const textToSend = messageText;
    setMessageText("");

    // Append locally for immediate feedback
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tempUserMsg = { id: Date.now(), sender: 'me', text: textToSend, timestamp };
    
    setActiveChat(prev => ({
      ...prev,
      messages: [...prev.messages, tempUserMsg]
    }));

    // Trigger typing indicator
    setIsTyping(true);

    try {
      await fetch(`/api/matches/${activeChat.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSend })
      });

      // Let typing run for 1.5 seconds (syncs with backend setTimeout)
      setTimeout(async () => {
        setIsTyping(false);
        onUpdateMessages(); // fetch updated messages from server
      }, 1500);
      
    } catch (e) {
      console.error("Error sending message", e);
      setIsTyping(false);
    }
  };

  if (activeChat) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-50 flex flex-col justify-between max-w-md mx-auto relative shadow-2xl">
        {/* Chat Header */}
        <div className="glassmorphism sticky top-0 z-10 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => {
                setActiveChat(null);
                onUpdateMessages();
              }}
              className="p-1 text-slate-500 hover:text-slate-700 active:scale-90 transition-all"
            >
              <ChevronLeft className="w-6 h-6 stroke-[3]" />
            </button>
            
            <img 
              src={activeChat.avatar} 
              alt={activeChat.name} 
              className="w-10 h-10 rounded-full object-cover border border-slate-100"
            />
            
            <div>
              <h3 className="text-sm font-black text-slate-800 leading-tight flex items-center gap-1">
                {activeChat.name}
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 fill-white" />
              </h3>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wide uppercase">{activeChat.tier}</p>
            </div>
          </div>

          <button 
            onClick={() => alert(`Connecting premium video call with ${activeChat.name}...`)}
            className="p-2.5 bg-emerald-50 text-emerald-500 rounded-full hover:bg-emerald-100 transition-all active:scale-90"
          >
            <PhoneCall className="w-4 h-4 fill-current" />
          </button>
        </div>

        {/* Chat Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 no-scrollbar bg-slate-50/50">
          
          <div className="text-center py-4">
            <div className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-200/50 px-3 py-1 rounded-full text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              <ShieldCheck className="w-3 h-3 text-emerald-500" />
              <span>End-to-End Encrypted Chat</span>
            </div>
          </div>

          {activeChat.messages.map((msg) => (
            <div 
              key={msg.id}
              className={`flex flex-col max-w-[75%] ${msg.sender === 'me' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
            >
              <div 
                className={`px-4 py-3 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === 'me' 
                    ? 'bg-slate-800 text-white rounded-br-none shadow-md' 
                    : 'bg-white border border-slate-150 text-slate-800 rounded-bl-none shadow-sm'
                }`}
              >
                {msg.text}
              </div>
              <span className="text-[9px] text-slate-400 mt-1 font-semibold tracking-wider px-1">
                {msg.timestamp}
              </span>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex flex-col items-start max-w-[75%] mr-auto">
              <div className="bg-white border border-slate-150 text-slate-800 px-4 py-3 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
              <span className="text-[9px] text-slate-400 mt-1 font-bold italic pl-1">
                {activeChat.name} is typing...
              </span>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Messaging Bar */}
        <div className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
          <input 
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={`Message ${activeChat.name}...`}
            className="flex-1 bg-slate-50 border border-slate-200 text-slate-800 rounded-full py-3 px-5 text-xs focus:outline-none focus:border-emerald-500 transition-all placeholder:text-slate-400 font-medium"
          />
          <button 
            onClick={handleSendMessage}
            disabled={!messageText.trim()}
            className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white p-3 rounded-full shadow-lg transition-all active:scale-90"
          >
            <Send className="w-4 h-4 fill-current" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 pb-6">
      <div>
        <h2 className="text-xl font-black text-slate-800 tracking-tight">Your Premium Connections</h2>
        <p className="text-xs text-slate-500 mt-1">Initiate a dialogue with your verified elite matches.</p>
      </div>

      {/* Matches List */}
      <div className="flex flex-col bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
        {matches.length === 0 ? (
          <div className="text-center py-12 px-6">
            <p className="text-sm text-slate-400 font-semibold">No matches yet.</p>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed max-w-[200px] mx-auto">Keep swiping in Discovery to build elite connections!</p>
          </div>
        ) : (
          matches.map((match, index) => (
            <div 
              key={match.id}
              onClick={() => handleOpenChat(match)}
              className={`flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-all duration-200 active:bg-slate-100/50 ${
                index !== matches.length - 1 ? 'border-b border-slate-100' : ''
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="relative">
                  <img 
                    src={match.avatar} 
                    alt={match.name} 
                    className="w-12 h-12 rounded-full object-cover border border-slate-100"
                  />
                  {match.unread && (
                    <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-rose-500 rounded-full border-2 border-white"></span>
                  )}
                </div>

                <div className="text-left">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1">
                    {match.name}
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 fill-white" />
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-1 max-w-[180px] font-light">
                    {match.messages.length > 0 
                      ? match.messages[match.messages.length - 1].text 
                      : `You matched with ${match.name}!`}
                  </p>
                </div>
              </div>

              <div className="text-right flex flex-col items-end gap-1.5">
                <span className="text-[10px] text-slate-400 font-semibold">{match.lastActive}</span>
                {match.unread && (
                  <span className="bg-rose-50 text-rose-500 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                    New Message
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default MatchesTab;
