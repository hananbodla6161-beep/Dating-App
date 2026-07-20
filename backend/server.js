const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory Database State
let userProfile = {
  name: "Hanan Farooq",
  age: 22,
  profession: "Software Engineer",
  membership: "Platinum Elite",
  avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400",
  trustScore: 99.4,
  matchesCount: 14,
  profileViews: 1240,
  likesReceived: 382,
  settings: {
    ghostMode: false,
    eliteMatchmaking: true,
    profileVerified: true,
    notificationSound: true
  }
};

let wallet = {
  balance: 2450,
  cardType: "Jazz Cash Smart Card",
  cardNumber: "0326-5661661",
  cardHolder: "Hanan Farooq",
  expiryDate: "2030",
  transactions: [
    { id: 1, date: "2026-07-19", description: "Elite Verification Badge", amount: -500, type: "purchase" },
    { id: 2, date: "2026-07-18", description: "OmniCredits Top Up", amount: 1000, type: "deposit" },
    { id: 3, date: "2026-07-15", description: "Super Like Bundle", amount: -200, type: "purchase" }
  ]
};

let profiles = [
  {
    id: 1,
    name: "Haseba Irfan",
    age: 28,
    profession: "Flutter Developer",
    tier: "Elite Verified",
    bio: "Seeking someone to share gallery openings in Basel and sunsets in Monaco. Passionate about minimalism, sculpture, and deep conversations over vintage champagne.",
    interests: ["Contemporary Art", "Yachting", "Polo", "Minimalism"],
    images: [
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&q=80&w=600"
    ],
    location: "Alipur, muzaffargarh.",
    matchScore: 98
  },
  {
    id: 2,
    name: "Abdullah Subhani",
    age: 21,
    profession: "Web Designer",
    tier: "Top 1% Club",
    bio: "Life is a collection of experiences. Let's make the next chapter extraordinary. I split my time between New York, Zurich, and St. Moritz.",
    interests: ["Sailing", "Alpine Skiing", "Vintage Wine", "Aviation"],
    images: [
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=600"
    ],
    location: "Sahiwaal, Pakista",
    matchScore: 95
  },
  {
    id: 3,
    name: "Zara Niaz",
    age: 20,
    profession: "Devops Developer",
    tier: "Verified Creator",
    bio: "Creating beauty in garments, seeking beauty in connection. Let's explore the finer things in life, starting with candlelight dinners and classical architecture.",
    interests: ["Fashion Design", "Architecture", "Equestrian", "Opera"],
    images: [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=600"
    ],
    location: "Arifwal, Pakistan",
    matchScore: 92
  },
  {
    id: 4,
    name: "Raqib Usman",
    age: 20,
    profession: "Aerospace Architect",
    tier: "Executive Member",
    bio: "Designing the future of space habitats. Looking for a co-pilot who appreciates stargazing, classical piano, and weekend flights to vineyards.",
    interests: ["Aviation", "Classical Piano", "Stargazing", "Vineyards"],
    images: [
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=600"
    ],
    location: "Fort Abbas, Pakistan",
    matchScore: 89
  }
];

let matches = [
  {
    id: 101,
    profileId: 1,
    name: "Hina Niaz",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150",
    tier: "Elite Verified",
    unread: false,
    lastActive: "Active 5m ago",
    messages: [
      { id: 1, sender: 'them', text: "Hello Alexander. I really liked your architectural design concept.", timestamp: "10:14 AM" },
      { id: 2, sender: 'me', text: "Thank you Aurelia! That was inspired by the minimalist glass pavilions.", timestamp: "10:15 AM" },
      { id: 3, sender: 'them', text: "Fascinating. We should chat about it over some gallery drinks soon.", timestamp: "10:16 AM" }
    ],
    botResponses: [
      "That sounds delightful. Would you prefer a gallery opening or a quiet wine bar?",
      "I'm opening a private showcase next Thursday. I'd love for you to be my guest.",
      "Indeed! Finer designs attract finer minds. Tell me, what's your favorite project so far?"
    ]
  },
  {
    id: 102,
    profileId: 3,
    name: "Alia Asif",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
    tier: "Verified Creator",
    unread: true,
    lastActive: "Active 1h ago",
    messages: [
      { id: 1, sender: 'them', text: "Hey! Do you ever design fashion houses or luxury retail spaces?", timestamp: "Yesterday" }
    ],
    botResponses: [
      "I think a collaboration between couture and structural design could be stunning.",
      "Let's grab espresso sometime at the atelier. We can sketch some concepts.",
      "Fabulous! Tell me, what inspires your aesthetic choices?"
    ]
  }
];

let streams = [
  {
    id: 201,
    host: "Yousaf Islam",
    title: "Sunset DJ Set from Ibiza Private Villa",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=150",
    viewers: 1420,
    coverUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&q=80&w=600",
    comments: [
      { id: 1, user: "Elena R.", text: "This set is amazing!" },
      { id: 2, user: "Marc K.", text: "Beautiful villa!" },
      { id: 3, user: "Yuki S.", text: "Greetings from Tokyo! 🌅" }
    ],
    simulatedComments: [
      { user: "Victoria P.", text: "Loving the deep house tracks! 🎶" },
      { user: "Dominic L.", text: "Wish I was in Ibiza right now" },
      { user: "Sophia G.", text: "Elite vibes only ✨" },
      { user: "Gavin D.", text: "Awesome transitions!" },
      { user: "Isabella B.", text: "Who else is watching from London? 🇬🇧" }
    ]
  },
  {
    id: 202,
    host: "Sharjeel Imran",
    title: "Charity Wine Tasting Masterclass",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150",
    viewers: 850,
    coverUrl: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&q=80&w=600",
    comments: [
      { id: 1, user: "Thomas M.", text: "Just opened a Bordeaux!" },
      { id: 2, user: "Charlotte V.", text: "Cheers everyone!" }
    ],
    simulatedComments: [
      { user: "Charles H.", text: "Is that a 2015 Vintage?" },
      { user: "Amelia J.", text: "What glass do you recommend for Cabernet?" },
      { user: "Lucas M.", text: "Great event for an amazing cause! 🍷" },
      { user: "Harper S.", text: "Absolutely phenomenal notes" }
    ]
  }
];

// Profile Endpoints
app.get('/api/profiles', (req, res) => {
  res.json(profiles);
});

app.post('/api/like', (req, res) => {
  const { profileId, type } = req.body; // type: 'like', 'superlike', 'pass'
  const profile = profiles.find(p => p.id === profileId);
  
  if (!profile) {
    return res.status(404).json({ error: "Profile not found" });
  }

  // Auto match on like or superlike for demo purposes (50% chance or if superlike)
  const isMatch = type === 'superlike' || (type === 'like' && Math.random() > 0.3);
  
  if (isMatch && !matches.find(m => m.profileId === profileId)) {
    const newMatch = {
      id: Date.now(),
      profileId: profile.id,
      name: profile.name,
      avatar: profile.images[0],
      tier: profile.tier,
      unread: true,
      lastActive: "Active just now",
      messages: [
        { id: 1, sender: 'them', text: `It's a Match! I'd love to connect.`, timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }
      ],
      botResponses: [
        `Thanks for the match, Alexander! I notice you appreciate aesthetic structures too.`,
        `Let's schedule a call this week!`,
        `How is your day going?`
      ]
    };
    matches.unshift(newMatch);
    userProfile.matchesCount += 1;
    return res.json({ status: "success", matched: true, match: newMatch });
  }

  res.json({ status: "success", matched: false });
});

// Matches Endpoints
app.get('/api/matches', (req, res) => {
  res.json(matches);
});

app.post('/api/matches/:id/messages', (req, res) => {
  const matchId = parseInt(req.params.id);
  const { text } = req.body;
  
  const matchIndex = matches.findIndex(m => m.id === matchId);
  if (matchIndex === -1) {
    return res.status(404).json({ error: "Match not found" });
  }

  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const newMessage = {
    id: Date.now(),
    sender: 'me',
    text,
    timestamp
  };
  
  matches[matchIndex].messages.push(newMessage);
  matches[matchIndex].unread = false;

  // Bot response simulation
  const responses = matches[matchIndex].botResponses;
  if (responses && responses.length > 0) {
    const botText = responses.shift(); // take the first response
    
    // Simulate typing delay in Express (add message to history after 1.5 seconds)
    setTimeout(() => {
      const responseTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      matches[matchIndex].messages.push({
        id: Date.now() + 1,
        sender: 'them',
        text: botText,
        timestamp: responseTimestamp
      });
      matches[matchIndex].unread = true;
    }, 1500);
  }

  res.json({ status: "success", message: newMessage });
});

// Live Endpoints
app.get('/api/live', (req, res) => {
  res.json(streams);
});

app.post('/api/live/:id/comments', (req, res) => {
  const streamId = parseInt(req.params.id);
  const { text } = req.body;
  const stream = streams.find(s => s.id === streamId);
  
  if (!stream) {
    return res.status(404).json({ error: "Stream not found" });
  }

  const newComment = {
    id: Date.now(),
    user: "Alexander (You)",
    text
  };

  stream.comments.push(newComment);
  res.json({ status: "success", comment: newComment });
});

// Wallet Endpoints
app.get('/api/wallet', (req, res) => {
  res.json(wallet);
});

app.post('/api/wallet/buy', (req, res) => {
  const { packageId, price, credits, paymentMethod, cardDetails } = req.body;
  
  wallet.balance += credits;
  
  let methodDesc = "Omni Black Card";
  if (paymentMethod === 'new_card' && cardDetails) {
    const cleanNum = (cardDetails.cardNumber || '').replace(/\s/g, '');
    const last4 = cleanNum.slice(-4) || '4444';
    methodDesc = `Visa •••• ${last4}`;
  } else if (paymentMethod === 'bank_transfer') {
    methodDesc = "Simulated Bank Link";
  }

  wallet.transactions.unshift({
    id: Date.now(),
    date: new Date().toISOString().split('T')[0],
    description: `Credits Purchase (${credits} OmniCredits) - via ${methodDesc}`,
    amount: credits,
    type: "deposit"
  });

  res.json({ status: "success", balance: wallet.balance, transactions: wallet.transactions });
});

// User Profile Settings Endpoints
app.get('/api/profile', (req, res) => {
  res.json(userProfile);
});

app.post('/api/profile', (req, res) => {
  userProfile = {
    ...userProfile,
    ...req.body
  };
  res.json({ status: "success", profile: userProfile });
});

// Start simulated comment generation loop
setInterval(() => {
  streams.forEach(stream => {
    if (stream.simulatedComments.length > 0) {
      const chance = Math.random();
      if (chance > 0.6) { // 40% chance of a comment every 4 seconds
        const randomComment = stream.simulatedComments[Math.floor(Math.random() * stream.simulatedComments.length)];
        stream.comments.push({
          id: Date.now() + Math.random(),
          user: randomComment.user,
          text: randomComment.text
        });
        // Keep comments list clean
        if (stream.comments.length > 25) {
          stream.comments.shift();
        }
      }
    }
  });
}, 4000);

app.listen(PORT, () => {
  console.log(`OmniDate Premium Server running on port ${PORT}`);
});
