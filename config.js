/**
 * HarkFlow AI — Public App Configuration
 * Safe to host on GitHub Pages. NEVER put private API secrets here.
 */
window.HARKFLOW_CONFIG = {
  appName: "DarkPlus AI",
  tagline: "PERSONAL AI WORKSPACE",
  supportEmail: "Ghaintyaar5@gmail.com",
  ownerEmails: [
    "ghaintyaar5@gmail.com",
    "takkar.puneet123@gmail.com"
  ],

  // Trial & Limit rules (also enforced server-side in supabase/schema.sql)
  trialDays: 7,
  trialDailyLimit: 5,

  // Live Payment Details (advance payment, strict no-refund after activation)
  payments: {
    mode: "live",
    testMode: false,
    upiId: "takkar.puneet123-2@okicici",
    upiPayeeName: "Puneet",
    razorpayMeUrl: "https://razorpay.me/@puneet6573",
    // Set to true ONLY after deploying server/index.js on Render with live RAZORPAY_KEY_ID + SECRET + WEBHOOK_SECRET
    autoRenewBackendReady: false,
    autoRenewApiBase: ""
  },

  pricing: {
    IN: {
      currency: "INR",
      symbol: "₹",
      monthly: 299,
      annual: 2499,
      annualSave: "Save 30%"
    },
    GLOBAL: {
      currency: "USD",
      symbol: "$",
      monthly: 9,
      annual: 79,
      annualSave: "Save 27%"
    }
  },

  // Optional Supabase Cloud Auth + RLS Database (paste PUBLIC anon/publishable key only — NEVER secret key!)
  supabase: {
    url: "",
    anonKey: ""
  },

  // Built-in Cross-Promotion Hub (Puneet's live projects)
  promoProjects: [
    {
      id: "linkpitch",
      name: "LinkPitch",
      category: "Creator Platform",
      tagline: "Free creator bio-link, media kit & Reel/YouTube rate card with direct brand sponsorships.",
      url: "https://creovoai-puneet.github.io/linkpitch/",
      cta: "Open LinkPitch",
      keywords: "creator media kit, free bio link, brand deals, instagram sponsorships"
    },
    {
      id: "worldnexa",
      name: "WORLDNEXA",
      category: "Global B2B Marketplace",
      tagline: "Discover global companies, products, services, jobs, projects & verified partnerships.",
      url: "https://worldnexa.onrender.com",
      cta: "Visit WORLDNEXA",
      keywords: "global B2B marketplace, companies directory, jobs, partnerships"
    },
    {
      id: "bandhan",
      name: "Bandhan Matrimony",
      category: "Matrimony App",
      tagline: "Modern Indian matchmaking portal with privacy-first profiles and transparent plans.",
      url: "https://creovoai-puneet.github.io/bandhan-matrimony/",
      cta: "View Bandhan",
      keywords: "indian matrimony app, serious matchmaking, verified profiles"
    },
    {
      id: "quickbolt",
      name: "QuickBolt AI (YouTube)",
      category: "Faceless Shorts Channel",
      tagline: "Daily Hinglish Shorts covering free AI tools, smart apps & digital productivity tips.",
      url: "https://www.youtube.com/results?search_query=QuickBolt+AI+free+tools",
      cta: "Watch Channel",
      keywords: "free AI tools shorts, hinglish tech tips, mobile apps"
    }
  ]
};
