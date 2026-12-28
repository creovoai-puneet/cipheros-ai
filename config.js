/**
 * HarkFlow AI — Public App Configuration
 * Safe to host on GitHub Pages. NEVER put private API secrets here.
 */
window.HARKFLOW_CONFIG = {
  appName: "CipherOS AI",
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

  // Optional DarkPlus AI Backend URL (Render Free deployment of server/index.js)
  // Powers server-side Gemini/Groq proxy + live Razorpay Subscriptions without exposing keys
  backend: {
    apiBase: ""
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

  // Supabase Cloud Auth + RLS Database (PUBLIC publishable/anon key ONLY — NEVER put secret key here!)
  // Run supabase/schema.sql once in Supabase SQL Editor to activate server-side Owner/7-day trial locks.
  supabase: {
    url: "https://qsjkwsbdmbptxfppfuxj.supabase.co",
    anonKey: "sb_publishable_cFF5jIOnLFfJpyvM1aB3uA_NzHChNJx",
    profileTable: "darkplus_profiles",
    quotaRpc: "darkplus_consume_quota"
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
      id: "vyro",
      name: "VYRO",
      category: "Video & Shorts App",
      tagline: "Global Android video & vertical Shorts platform with Creator Studio, Media3 HD streaming & live Play Billing.",
      url: "https://creovoai-puneet.github.io/vyro-live/",
      cta: "Open VYRO",
      keywords: "video app, shorts streaming, creator studio, Android video"
    },
    {
      id: "kashvo",
      name: "KASHVO FINANCE",
      category: "Fintech Marketplace",
      tagline: "Your Complete Financial Network — connecting customers with verified Banks, NBFCs & authorized partners.",
      url: "https://kashvo-in.cloud.run/",
      cta: "Open KASHVO",
      keywords: "indian fintech marketplace, personal loan comparison, RBI LSP, KASHVO FINANCE"
    },
    {
      id: "nextube",
      name: "NEXTUBE",
      category: "Video & Creator Ecosystem",
      tagline: "Your Videos. Your World. Global video sharing, streaming, and creator monetization platform.",
      url: "https://creovoai-puneet.github.io/nextube/",
      cta: "Open NEXTUBE",
      keywords: "video sharing, streaming platform, creator monetization, NEXTUBE"
    }
  ]
};
