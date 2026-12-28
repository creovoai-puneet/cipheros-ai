(() => {
  "use strict";

  const CFG = window.HARKFLOW_CONFIG;
  const STORE_KEY = "cipheros_ai_state_v1";

  const ICONS = {
    chat: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`,
    script: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
    captions: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>`,
    email: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
    bio: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    seo: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    promo: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    poster: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>`
  };

  const TOOLS = [
    { id: "script", name: "Shorts / Reels Script", desc: "Viral 3-sec hook, body & CTA in Hinglish or English.", placeholder: "e.g., 3 free AI websites for students & creators" },
    { id: "captions", name: "Captions & Hashtags", desc: "Ready titles, descriptions & tags for YT, IG, X & LinkedIn.", placeholder: "e.g., Launching my free LinkPitch media kit tool" },
    { id: "email", name: "Cold Email & Pitch", desc: "Sponsor outreach, B2B lead emails & crisp follow-ups.", placeholder: "e.g., Pitch LinkPitch brand sponsorships to D2C skincare brands" },
    { id: "bio", name: "Bio & Landing Copy", desc: "High-converting headlines, taglines & creator bios.", placeholder: "e.g., WORLDNEXA global B2B marketplace for Indian exporters" },
    { id: "seo", name: "SEO Blog & Keywords", desc: "Meta title, meta description, outline & target keywords.", placeholder: "e.g., Best free creator media kit apps in India 2026" },
    { id: "promo", name: "App Promo Generator", desc: "Cross-promo posts for LinkPitch, WORLDNEXA, Bandhan & affiliates.", placeholder: "e.g., LinkPitch — free creator media kit & 0% commission brand deals" },
    { id: "calendar", name: "7-Day Content Plan", desc: "Full weekly posting schedule you can push to Queue.", placeholder: "e.g., Daily faceless tech & AI tools YouTube Shorts" },
    { id: "poster", name: "Poster & Thumb Lab", desc: "Real PNG exporter for IG Posts, Shorts covers & YT thumbnails.", isView: "poster" }
  ];

  const POSTER_THEMES = [
    { id: "alabaster", name: "Hark Alabaster", bg: "#f5f4f0", card: "#ffffff", accent: "#141413", ink: "#141413", sub: "#6e6c66" },
    { id: "emerald", name: "Obsidian Emerald", bg: "#060908", card: "#0c1411", accent: "#00e58f", ink: "#e8f5ee", sub: "#9cb3a8" },
    { id: "cyan", name: "Midnight Cyan", bg: "#050b12", card: "#0a1624", accent: "#22d3ee", ink: "#ecfeff", sub: "#94b5c4" },
    { id: "amber", name: "Breach Amber", bg: "#0d0905", card: "#1a130b", accent: "#f59e0b", ink: "#fffbeb", sub: "#c2b093" },
    { id: "crimson", name: "Red Team", bg: "#0d0608", card: "#190d11", accent: "#ff4d6d", ink: "#fff1f2", sub: "#c29aa3" },
    { id: "light", name: "Tactical Light", bg: "#f2f5f3", card: "#ffffff", accent: "#047857", ink: "#0b1410", sub: "#475951" }
  ];

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.usageDate !== todayStr()) {
          parsed.usageDate = todayStr();
          parsed.dailyUsed = 0;
        }
        return parsed;
      }
    } catch (_) {}
    return {
      theme: "light",
      view: "home",
      activeTool: "script",
      region: "IN",
      billingCycle: "monthly",
      user: {
        email: "",
        name: "Guest",
        role: "trial", // "owner" | "pro" | "trial"
        signedIn: false,
        trialStartedAt: Date.now()
      },
      usageDate: todayStr(),
      dailyUsed: 0,
      ai: {
        provider: "template", // "template" | "gemini" | "groq" | "backend"
        geminiKey: "",
        groqKey: "",
        backendUrl: ""
      },
      chat: [
        {
          role: "ai",
          text: "Welcome to CipherOS AI.\n\nCommand me to write Reels/Shorts scripts, captions, cold emails, SEO blogs, or promote your apps (LinkPitch, WORLDNEXA, Bandhan Matrimony, VYRO).\n\nNote: Running in Fast Template Engine mode. Add a free Gemini/Groq API key or connect the CipherOS AI Backend in Settings for live LLM replies.",
          engine: "SYSTEM",
          ts: Date.now()
        }
      ],
      customPromos: [],
      queue: [
        {
          id: "q_seed_1",
          title: "Short #1: 3 Free Websites Every Creator Needs",
          platform: "YouTube Shorts",
          date: todayStr(),
          status: "ready",
          text: "Hook: Yeh 3 free websites mobile pe save kar lo!\n1. Canva.com\n2. LinkPitch (creovoai-puneet.github.io/linkpitch)\n3. WORLDNEXA (worldnexa.onrender.com)\nCTA: Links pinned comment mein hain. Explore all apps: creovoai-puneet.github.io"
        },
        {
          id: "q_seed_2",
          title: "LinkPitch Promo: Free Creator Media Kit",
          platform: "Instagram",
          date: todayStr(),
          status: "draft",
          text: "Stop losing brand deals in DMs! Create your free creator media kit & Reel rate card in 60 seconds with LinkPitch (0% commission). Link: https://creovoai-puneet.github.io/linkpitch/"
        }
      ],
      poster: {
        size: "1080x1080",
        theme: "alabaster",
        kicker: "DARKPLUS AI",
        headline: "Create faster.\nThink clearer.",
        subtitle: "Scripts, Captions, Posters, SEO & App Promo",
        brand: "DARKPLUS AI  •  PUNEET"
      }
    };
  }

  const SB_SESSION_KEY = "darkplus_sb_session_v1";
  let state = loadState();
  if (typeof state.ai.backendUrl !== "string") state.ai.backendUrl = "";
  let sbSession = (() => {
    try { return JSON.parse(localStorage.getItem(SB_SESSION_KEY) || "null"); } catch (_) { return null; }
  })();
  let sbSchemaState = "checking"; // "checking" | "ready" | "needs_sql" | "unconfigured"
  let backendCaps = { checked: false, ok: false, aiLiveReady: false, geminiReady: false, groqReady: false, liveSubsReady: false };
  let lastToolOutput = "";
  let toastTimer = null;

  function saveSbSession(sess) {
    sbSession = sess;
    try {
      if (sess) localStorage.setItem(SB_SESSION_KEY, JSON.stringify(sess));
      else localStorage.removeItem(SB_SESSION_KEY);
    } catch (_) {}
  }

  function sbConfigured() {
    return Boolean(CFG.supabase && CFG.supabase.url && CFG.supabase.anonKey);
  }

  function sbProfileTable() {
    return (CFG.supabase && CFG.supabase.profileTable) || "darkplus_profiles";
  }

  function sbQuotaRpc() {
    return (CFG.supabase && CFG.supabase.quotaRpc) || "darkplus_consume_quota";
  }

  function getBackendBase() {
    const raw = (state.ai && state.ai.backendUrl) || (CFG.backend && CFG.backend.apiBase) || (CFG.payments && CFG.payments.autoRenewApiBase) || "";
    return raw.trim().replace(/\/$/, "");
  }

  function isLiveSubsReady() {
    return Boolean(
      (CFG.payments && CFG.payments.autoRenewBackendReady && getBackendBase()) ||
      (backendCaps.ok && backendCaps.liveSubsReady && getBackendBase())
    );
  }

  async function checkSupabaseSchema() {
    if (!sbConfigured()) { sbSchemaState = "unconfigured"; return; }
    try {
      const res = await fetch(`${CFG.supabase.url}/rest/v1/${sbProfileTable()}?select=id&limit=1`, {
        headers: { apikey: CFG.supabase.anonKey }
      });
      if (res.status === 404) {
        sbSchemaState = "needs_sql";
      } else if (res.ok || res.status === 401 || res.status === 403) {
        sbSchemaState = "ready";
      } else {
        sbSchemaState = "needs_sql";
      }
    } catch (_) {
      sbSchemaState = "unconfigured";
    }
    if (state.view === "settings") renderSettings(document.getElementById("viewRoot"));
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = 9000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: ctrl.signal });
    } catch (err) {
      if (err?.name === "AbortError") throw new Error(`Request timed out (${Math.round(timeoutMs / 1000)}s)`);
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchBackendStatus(skipRerender = false) {
    const base = getBackendBase();
    if (!base) {
      backendCaps = { checked: true, ok: false, aiLiveReady: false, geminiReady: false, groqReady: false, liveSubsReady: false };
      return backendCaps;
    }
    try {
      const res = await fetchWithTimeout(`${base}/api/health`, {}, 8000);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const c = data.capabilities || {};
      backendCaps = {
        checked: true,
        ok: Boolean(data.ok),
        aiLiveReady: Boolean(c.aiLiveReady),
        geminiReady: Boolean(c.geminiReady),
        groqReady: Boolean(c.groqReady),
        liveSubsReady: Boolean(c.liveSubsReady)
      };
    } catch (_) {
      backendCaps = { checked: true, ok: false, aiLiveReady: false, geminiReady: false, groqReady: false, liveSubsReady: false };
    }
    updateChrome();
    if (!skipRerender && state.view === "settings") renderSettings(document.getElementById("viewRoot"));
    return backendCaps;
  }

  async function syncProfileFromSupabase() {
    if (!sbConfigured() || !sbSession?.access_token) return false;
    try {
      const res = await fetch(
        `${CFG.supabase.url}/rest/v1/${sbProfileTable()}?select=email,role,trial_started_at,trial_ends_at,daily_used,usage_date,subscription_status,plan_cycle&limit=1`,
        {
          headers: {
            apikey: CFG.supabase.anonKey,
            Authorization: `Bearer ${sbSession.access_token}`
          }
        }
      );
      if (res.status === 404) { sbSchemaState = "needs_sql"; return false; }
      if (!res.ok) return false;
      sbSchemaState = "ready";
      const rows = await res.json();
      const p = rows?.[0];
      if (!p) return false;
      state.user.email = p.email || state.user.email;
      state.user.role = p.role || "trial";
      state.user.name = p.role === "owner" ? "Puneet (Owner)" : (p.email || state.user.email).split("@")[0];
      state.user.signedIn = true;
      state.user.trialStartedAt = p.trial_started_at ? Date.parse(p.trial_started_at) : state.user.trialStartedAt;
      state.user.trialEndsAt = p.trial_ends_at || null;
      state.user.subscriptionStatus = p.subscription_status || "none";
      state.dailyUsed = p.usage_date === todayStr() ? Number(p.daily_used || 0) : 0;
      state.usageDate = todayStr();
      saveState();
      updateChrome();
      return true;
    } catch (_) {
      return false;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function copyText(text, label = "Copied to clipboard") {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(label)).catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast(label);
  }

  function isOwnerEmail(email) {
    const e = (email || "").trim().toLowerCase();
    return CFG.ownerEmails.map(x => x.toLowerCase()).includes(e);
  }

  function getPlanStatus() {
    const u = state.user;
    if (u.role === "owner" || isOwnerEmail(u.email)) {
      return { tier: "owner", label: "OWNER • UNLIMITED", daysLeft: 999, limit: Infinity, used: state.dailyUsed, locked: false };
    }
    if (u.role === "pro") {
      return { tier: "pro", label: "PRO ACTIVE", daysLeft: 30, limit: Infinity, used: state.dailyUsed, locked: false };
    }
    const elapsedDays = Math.floor((Date.now() - (u.trialStartedAt || Date.now())) / 86400000);
    const daysLeft = Math.max(0, CFG.trialDays - elapsedDays);
    const limit = CFG.trialDailyLimit;
    const locked = daysLeft <= 0 || state.dailyUsed >= limit;
    return {
      tier: daysLeft <= 0 ? "expired" : "trial",
      label: daysLeft <= 0 ? "TRIAL EXPIRED" : `TRIAL • ${daysLeft}D LEFT`,
      daysLeft,
      limit,
      used: state.dailyUsed,
      locked
    };
  }

  function activeEngineLabel() {
    if (state.ai.provider === "gemini" && state.ai.geminiKey.trim()) return { live: true, text: "Gemini Live" };
    if (state.ai.provider === "groq" && state.ai.groqKey.trim()) return { live: true, text: "Groq Live" };
    if (backendCaps.ok && backendCaps.aiLiveReady && getBackendBase()) return { live: true, text: "Server AI Live" };
    return { live: false, text: "Template Mode" };
  }

  function updateChrome() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const eng = activeEngineLabel();
    const dot = document.getElementById("engineDot");
    const txt = document.getElementById("engineStatusText");
    if (dot && txt) {
      dot.classList.toggle("template", !eng.live);
      txt.textContent = eng.text;
    }

    const authBtn = document.getElementById("authBtn");
    if (authBtn) {
      authBtn.textContent = state.user.signedIn ? (state.user.name || "Account") : "Sign In";
    }

    const plan = getPlanStatus();
    const topUp = document.getElementById("topUpgradeBtn");
    if (topUp) {
      topUp.classList.toggle("hidden", plan.tier === "owner" || plan.tier === "pro");
    }

    const planCard = document.getElementById("sidebarPlanCard");
    if (planCard) {
      const pct = plan.limit === Infinity ? 100 : Math.min(100, Math.round((plan.used / plan.limit) * 100));
      planCard.innerHTML = `
        <div class="sidebar-plan-top">
          <span class="plan-badge ${plan.tier}">${plan.label}</span>
        </div>
        <p class="sidebar-plan-desc">
          ${plan.tier === "owner"
            ? "Owner access active. Free & unlimited app-side usage."
            : plan.tier === "pro"
              ? "Pro unlocked. Full access to all 8 AI modules."
              : plan.tier === "expired"
                ? "7-day trial ended. Upgrade to unlock all tools."
                : `${plan.used}/${plan.limit} daily runs used today.`}
        </p>
        <div class="meter"><span style="width:${pct}%;"></span></div>
        ${plan.tier === "owner" || plan.tier === "pro"
          ? `<button class="btn btn-secondary btn-sm btn-full" data-nav-go="settings">API &amp; Mode</button>`
          : `<button class="btn btn-primary btn-sm btn-full" id="sidebarUpgradeBtn">Unlock Pro Plan</button>`}
      `;
      const sbUp = document.getElementById("sidebarUpgradeBtn");
      if (sbUp) sbUp.addEventListener("click", () => navigate("pricing"));
    }

    const promoMini = document.getElementById("sidebarPromoLinks");
    if (promoMini) {
      promoMini.innerHTML = getAllPromos().slice(0, 4).map(p =>
        `<a href="${escapeHtml(p.url)}" target="_blank" rel="noopener">${escapeHtml(p.name.split(" ")[0])}</a>`
      ).join("");
    }

    document.querySelectorAll("[data-view]").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-view") === state.view);
    });
  }

  function getAllPromos() {
    return [...CFG.promoProjects, ...(state.customPromos || [])];
  }

  async function consumeQuota() {
    // 1. Server-side enforcement via Supabase RPC when signed in & schema ready
    if (sbConfigured() && sbSession?.access_token && sbSchemaState === "ready") {
      try {
        const res = await fetch(`${CFG.supabase.url}/rest/v1/rpc/${sbQuotaRpc()}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: CFG.supabase.anonKey,
            Authorization: `Bearer ${sbSession.access_token}`
          },
          body: "{}"
        });
        if (res.ok) {
          const q = await res.json();
          if (q.role) state.user.role = q.role;
          if (typeof q.daily_used === "number") state.dailyUsed = q.daily_used;
          saveState();
          updateChrome();
          if (!q.allowed) {
            openPaywallModal(
              q.reason === "trial_expired"
                ? "Your 7-day free trial has ended (verified server-side). Upgrade with advance payment to continue."
                : `Daily trial limit reached (${CFG.trialDailyLimit}/${CFG.trialDailyLimit} today, verified server-side). Upgrade to Pro for unlimited runs!`
            );
            return false;
          }
          return true;
        }
      } catch (_) {
        // Fall through to local check only on transient network error
      }
    }

    // 2. Local guard fallback (preview mode / before schema.sql is run)
    const plan = getPlanStatus();
    if (plan.locked) {
      openPaywallModal(plan.tier === "expired"
        ? "Your 7-day free trial has ended. Upgrade with advance payment to continue using all AI tools."
        : `Daily trial limit reached (${plan.limit}/${plan.limit} today). Upgrade to Pro for unlimited app-side runs!`);
      return false;
    }
    if (plan.tier === "trial") {
      state.dailyUsed += 1;
      saveState();
      updateChrome();
    }
    return true;
  }

  const GEMINI_FREE_MODELS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];
  const GROQ_FREE_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

  async function callGeminiDirect(apiKey, systemPrompt, userPrompt) {
    let lastErr = null;
    for (const model of GEMINI_FREE_MODELS) {
      try {
        const res = await fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey
            },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\nUSER TASK:\n${userPrompt}` }] }]
            })
          },
          9000
        );
        const data = await res.json().catch(() => ({}));
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (res.ok && text) return { text: text.trim(), engine: `GEMINI (${model})` };
        lastErr = new Error(data?.error?.message || `Gemini ${model} HTTP ${res.status}`);
        if (res.status === 400 || res.status === 401 || res.status === 403) break;
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error("Gemini API error");
  }

  async function callGroqDirect(apiKey, systemPrompt, userPrompt) {
    let lastErr = null;
    for (const model of GROQ_FREE_MODELS) {
      try {
        const res = await fetchWithTimeout(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
              ]
            })
          },
          9000
        );
        const data = await res.json().catch(() => ({}));
        const text = data?.choices?.[0]?.message?.content;
        if (res.ok && text) return { text: text.trim(), engine: `GROQ (${model})` };
        lastErr = new Error(data?.error?.message || `Groq ${model} HTTP ${res.status}`);
        if (res.status === 400 || res.status === 401 || res.status === 403) break;
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error("Groq API error");
  }

  async function callAI(systemPrompt, userPrompt, toolId = "chat") {
    // 1. Live Gemini Free Tier (user's own key in browser localStorage)
    if (state.ai.provider === "gemini" && state.ai.geminiKey.trim()) {
      try {
        return await callGeminiDirect(state.ai.geminiKey.trim(), systemPrompt, userPrompt);
      } catch (err) {
        showToast("Gemini failed — using fallback template");
        return { text: buildTemplate(toolId, userPrompt) + `\n\n[Fallback note: ${err.message}]`, engine: "TEMPLATE" };
      }
    }

    // 2. Live Groq Free Tier (user's own key in browser localStorage)
    if (state.ai.provider === "groq" && state.ai.groqKey.trim()) {
      try {
        return await callGroqDirect(state.ai.groqKey.trim(), systemPrompt, userPrompt);
      } catch (err) {
        showToast("Groq failed — using fallback template");
        return { text: buildTemplate(toolId, userPrompt) + `\n\n[Fallback note: ${err.message}]`, engine: "TEMPLATE" };
      }
    }

    // 3. CipherOS AI Backend Server Proxy (Gemini/Groq keys protected on Render + server-side quota)
    const base = getBackendBase();
    if (base && backendCaps.ok && backendCaps.aiLiveReady) {
      try {
        const headers = { "Content-Type": "application/json" };
        if (sbSession?.access_token) headers.Authorization = `Bearer ${sbSession.access_token}`;
        const res = await fetch(`${base}/api/ai/generate`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            systemPrompt,
            prompt: userPrompt,
            preferredProvider: state.ai.provider === "groq" ? "groq" : "gemini"
          })
        });
        const data = await res.json();
        if (res.status === 401) {
          openAuthModal();
          throw new Error(data.error || "Sign in required for server AI");
        }
        if (res.status === 403) {
          openPaywallModal(data.error || "Trial limit reached.");
          throw new Error(data.error || "Quota blocked");
        }
        if (!res.ok || !data.text) throw new Error(data.error || `Backend HTTP ${res.status}`);
        if (data.quota) {
          if (data.quota.role) state.user.role = data.quota.role;
          if (typeof data.quota.daily_used === "number") state.dailyUsed = data.quota.daily_used;
          saveState();
          updateChrome();
        }
        return { text: data.text, engine: data.engine || "SERVER AI LIVE" };
      } catch (err) {
        showToast("Server AI unavailable — using fallback template");
        return { text: buildTemplate(toolId, userPrompt) + `\n\n[Fallback note: ${err.message}]`, engine: "TEMPLATE" };
      }
    }

    // 4. Honest Built-in Instant Template Engine
    return { text: buildTemplate(toolId, userPrompt), engine: "TEMPLATE" };
  }

  function buildTemplate(toolId, rawInput, opts = {}) {
    const topic = (rawInput || "Free AI Tools for Creators").trim();
    const lang = opts.lang || "Hinglish";
    const dur = opts.duration || "30s";
    const platform = opts.platform || "YouTube Shorts";
    const promos = getAllPromos();
    const linkPitchUrl = promos[0]?.url || "https://creovoai-puneet.github.io/linkpitch/";
    const worldnexaUrl = promos[1]?.url || "https://worldnexa.onrender.com";

    switch (toolId) {
      case "script":
        return `// ${platform.toUpperCase()} SCRIPT (${dur} • ${lang})
TOPIC: ${topic}

[0:00 - 0:03] HOOK (Stop-Scroll):
${lang === "English"
  ? `"Stop scrolling — most people still don't know this hack about ${topic}!"`
  : `"Ruko! 90% log abhi bhi ${topic} ka yeh secret tareeka nahi jaante..."`}

[0:03 - 0:18] VALUE BREAKDOWN:
• Point 1: ${topic} start karne ka fastest free method — seedha mobile se.
• Point 2: Pehle 1 clean template pick karo, phir copy-paste karke customize karo.
• Point 3: Consistency rakho — roz 1 Short/Reel post karo pinned comment link ke saath.

[0:18 - ${dur}] CTA & CROSS-PROMO:
${lang === "English"
  ? `"Save this post right now! Check the pinned comment for free tools (LinkPitch & WORLDNEXA). Follow for daily drops."`
  : `"Isse abhi SAVE kar lo! Free links pinned comment mein hain (LinkPitch + WORLDNEXA). Daily AI & tech hacks ke liye Subscribe karo!"`}

VISUAL DIRECTION:
- High-contrast cyber dark card, bold 3-word caption pop every 2s.
- Add your quick natural voiceover before uploading (best reach + monetization safe).`;

      case "captions":
        return `// TITLES, CAPTION & HASHTAGS — ${platform}
TOPIC: ${topic}

VIRAL TITLE OPTIONS:
1. ${topic} — 99% Log Yeh Galti Karte Hain!
2. Free Way to Master ${topic} in 60 Seconds
3. Stop Paying! Try This ${topic} Workflow Today

READY CAPTION:
${topic} ko easy & fast banane ka simple breakdown.
Save this for later — and check the links below:
• Free Creator Media Kit: ${linkPitchUrl}
• Global B2B Deals & Jobs: ${worldnexaUrl}

Comment "LINK" if you want the full checklist!

HASHTAGS:
#AITools #CreatorTips #TechShorts #Productivity #DigitalIndia #SideHustle #FreeTools #Automation`;

      case "email":
        return `// COLD EMAIL & OUTREACH PITCH
CONTEXT: ${topic}

Subject: Quick idea for your growth — ${topic.slice(0, 48)}

Hi [Name],

I noticed your work in [Niche/Brand] and wanted to share something practical regarding ${topic}.

We built a fast, zero-fluff workflow that helps creators and businesses save hours every week without expensive subscriptions:
- Live Creator Media Kits & direct deals: ${linkPitchUrl}
- Global B2B products, jobs & partnerships: ${worldnexaUrl}

Would you be open to a quick 2-minute preview link this week?

Best regards,
Puneet
Support: ${CFG.supportEmail}`;

      case "bio":
        return `// BIO, TAGLINE & LANDING COPY
BRAND / TOPIC: ${topic}

HERO HEADLINE:
Build Faster. Automate Smarter. Scale ${topic}.

SUBHEADLINE:
One clean command center designed for creators, founders & growth teams — launch in seconds with zero technical headache.

INSTAGRAM / X BIO (Short):
⚡ ${topic} | Free AI & Creator Systems
🚀 Build, Promote & Monetize Faster
👇 Live Apps & Tools
${linkPitchUrl}

3 BULLET VALUE PROPS:
• Ready-to-post scripts, captions & PNG posters in seconds
• Built-in cross-promotion across your live apps & channels
• 7-day free trial, advance pro access & transparent pricing`;

      case "seo": {
        const cleanSeoTopic = topic.toLowerCase().replace(/^best\s+free\s+/i, "").replace(/\s+2026$/i, "").trim();
        return `// SEO BLUEPRINT & KEYWORD PACK
FOCUS TOPIC: ${topic}

META TITLE (<=60 chars):
${topic.slice(0, 44)} | 2026 Guide

META DESCRIPTION (<=155 chars):
Discover the fastest, practical way to use ${topic} in 2026. Free tools, templates, checklists & step-by-step workflow for creators and businesses.

TARGET KEYWORDS:
- Primary: ${topic.toLowerCase()}
- Secondary: best free ${cleanSeoTopic} 2026
- Long-tail: how to use ${cleanSeoTopic} on mobile free

ARTICLE OUTLINE (H1 → H3):
H1: ${topic} — Complete Beginner to Pro Guide (2026)
  H2: Why ${topic} Matters Right Now
  H2: Step-by-Step Free Workflow (Mobile Friendly)
  H2: Top Free Tools & Templates (LinkPitch & WORLDNEXA)
  H2: Common Mistakes to Avoid
  H2: FAQ & Quick Checklist`;
      }

      case "promo": {
        const match = promos.find(p => topic.toLowerCase().includes(p.name.toLowerCase().split(" ")[0])) || promos[0];
        return `// CROSS-PROMOTION CAMPAIGN PACK
PROJECT: ${match.name} (${match.category})
URL: ${match.url}

1) YOUTUBE SHORT / IG REEL HOOK:
"Agar aap ${match.category.toLowerCase()} dhoondh rahe ho jo actually free aur fast ho — yeh try karo: ${match.name}!"

2) SOCIAL POST (X / LinkedIn / WhatsApp Status):
Just launched / live: **${match.name}**
${match.tagline}

Check it live here 👉 ${match.url}
Built independently by Puneet. Feedback welcome!

3) PINNED COMMENT CTA:
"🔗 Direct link: ${match.url} — Save & share with someone who needs this!"

4) SHORT KEYWORDS:
${match.keywords || "free tool, app launch, productivity"}`;
      }

      case "calendar":
        return `// 7-DAY CONTENT SPRINT PLAN
NICHE: ${topic}

DAY 1 (Mon) — Hook Short: "3 Free Tools for ${topic}" + LinkPitch promo
DAY 2 (Tue) — Tutorial Carousel: Step-by-step ${topic} workflow (Poster Lab PNG)
DAY 3 (Wed) — Mistake Post: "Stop doing this wrong in ${topic}"
DAY 4 (Thu) — Case Study / WORLDNEXA highlight + pinned comment link
DAY 5 (Fri) — Quick Comparison: Free vs Paid tools for ${topic}
DAY 6 (Sat) — Q&A / Comment reply Short + Bandhan / Network link
DAY 7 (Sun) — Batch-create next week's 7 posts & schedule inside YouTube Studio

TIP: Push each day's draft into Schedule Queue so nothing gets missed.`;

      default:
        return `Summary for: "${topic}"

ACTIONABLE PLAN:
1. Define your single hook/headline clearly for mobile viewers.
2. Open the dedicated module (Script, Captions, Poster Lab, Email, SEO, or Promo) to generate formatted output.
3. Add to Schedule Queue and copy directly into YouTube Studio / Instagram / LinkedIn.

QUICK ECOSYSTEM LINKS:
• LinkPitch: ${linkPitchUrl}
• WORLDNEXA: ${worldnexaUrl}

(Mode: Fast Instant Template Engine — add a free Gemini or Groq API key in API Keys & Config for live AI generation.)`;
    }
  }

  function navigate(view) {
    state.view = view;
    saveState();
    updateChrome();
    renderView();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function renderView() {
    const root = document.getElementById("viewRoot");
    if (!root) return;
    switch (state.view) {
      case "home": renderHome(root); break;
      case "chat": renderChat(root); break;
      case "tools": renderTools(root); break;
      case "poster": renderPoster(root); break;
      case "promote": renderPromote(root); break;
      case "queue": renderQueue(root); break;
      case "pricing": renderPricing(root); break;
      case "settings": renderSettings(root); break;
      default: renderHome(root);
    }
  }

  function renderHome(root) {
    const plan = getPlanStatus();
    const eng = activeEngineLabel();
    const promos = getAllPromos();
    root.innerHTML = `
      <div class="command-hero">
        <div class="terminal-bar">
          <span class="terminal-dots"><i></i><i></i><i></i> &nbsp;root@darkplus:~/${escapeHtml(state.user.role)}</span>
          <span>${eng.live ? "● LIVE LLM READY" : "● TEMPLATE MODE"}</span>
        </div>
        <h1 class="page-title"><span class="prefix">&gt;_</span>${escapeHtml(CFG.appName)} Command Center</h1>
        <p class="page-sub">Chat, draft scripts, design posters, write outreach emails, and promote your apps from one calm workspace.</p>
        <div class="command-box">
          <span class="cmd-prompt">&gt;_</span>
          <textarea id="homeCmdInput" placeholder="Ask CipherOS AI to draft a post, script, email, or promo..."></textarea>
          <button class="btn btn-primary" id="homeCmdRun">Ask</button>
        </div>
        <div class="quick-chips">
          <button class="chip" data-chip="script:3 free AI websites for students & creators">Viral Short Script</button>
          <button class="chip" data-chip="promo:LinkPitch free creator media kit">Promote LinkPitch</button>
          <button class="chip" data-chip="promo:WORLDNEXA global B2B marketplace">Promote WORLDNEXA</button>
          <button class="chip" data-chip="email:Pitch sponsors for my YouTube channel">Sponsor Email</button>
          <button class="chip" data-chip="seo:Best free AI tools for creators in India 2026">SEO Blog Pack</button>
        </div>
      </div>

      <div class="stat-row">
        <div class="stat-card">
          <div class="stat-k">Access Tier</div>
          <div class="stat-v" style="font-size:17px;">${plan.tier === "owner" ? "Owner ∞" : plan.tier === "pro" ? "Pro ∞" : `${plan.daysLeft}d TRIAL`}</div>
        </div>
        <div class="stat-card">
          <div class="stat-k">Studio Tools</div>
          <div class="stat-v">8 Tools</div>
        </div>
        <div class="stat-card">
          <div class="stat-k">Queue Drafts</div>
          <div class="stat-v">${state.queue.length}</div>
        </div>
        <div class="stat-card">
          <div class="stat-k">Promo Network</div>
          <div class="stat-v">${promos.length} Apps</div>
        </div>
      </div>

      <div class="section-bar">
        <h2>Studio Tools</h2>
        <button class="btn btn-ghost btn-sm" data-go="tools">Open Studio →</button>
      </div>
      <div class="grid-4">
        ${TOOLS.map(t => `
          <button class="tool-card" data-launch-tool="${t.id}">
            <div class="tool-icon">${ICONS[t.id] || ICONS.chat}</div>
            <h3>${escapeHtml(t.name)}</h3>
            <p>${escapeHtml(t.desc)}</p>
          </button>
        `).join("")}
      </div>

      <div class="section-bar">
        <h2>Your Apps & Cross-Promotion</h2>
        <button class="btn btn-ghost btn-sm" data-go="promote">Manage Apps →</button>
      </div>
      <div class="grid-2">
        ${promos.slice(0, 4).map(p => `
          <div class="promo-card">
            <div class="promo-card-head">
              <h3>${escapeHtml(p.name)}</h3>
              <span class="promo-card-tag">${escapeHtml(p.category)}</span>
            </div>
            <p>${escapeHtml(p.tagline)}</p>
            <div class="promo-actions">
              <a class="btn btn-secondary btn-sm" href="${escapeHtml(p.url)}" target="_blank" rel="noopener">${escapeHtml(p.cta || "Open")} ↗</a>
              <button class="btn btn-primary btn-sm" data-promo-gen="${escapeHtml(p.id)}">Promo Post</button>
              <button class="btn btn-secondary btn-sm" data-promo-poster="${escapeHtml(p.id)}">Poster PNG</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;

    document.getElementById("homeCmdRun").addEventListener("click", () => {
      const val = document.getElementById("homeCmdInput").value.trim();
      if (!val) { showToast("Enter a command first"); return; }
      navigate("chat");
      setTimeout(() => sendChatMessage(val), 40);
    });
    document.getElementById("homeCmdInput").addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        document.getElementById("homeCmdRun").click();
      }
    });
    bindCommonLinks(root);
  }

  function renderChat(root) {
    const eng = activeEngineLabel();
    root.innerHTML = `
      <div class="chat-wrap">
        <div class="chat-head">
          <div>
            <div class="mono" style="font-size:14px;font-weight:700;">Chat</div>
            <div class="mono" style="font-size:11px;color:var(--ink-muted);">${eng.text} • Memory saved locally</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-secondary btn-sm" data-go="settings">API Key</button>
            <button class="btn btn-secondary btn-sm" id="clearChatBtn">Clear</button>
          </div>
        </div>
        <div class="chat-stream" id="chatStream">
          ${state.chat.map((m, idx) => `
            <div class="msg ${m.role}">
              <div>${escapeHtml(m.text)}</div>
              ${m.role === "ai" ? `
                <div class="msg-meta">
                  <span>${escapeHtml(m.engine || "SYSTEM")}</span>
                  <button class="btn-ghost btn-sm" style="padding:2px 6px;font-size:11px;" data-copy-chat="${idx}">Copy</button>
                  <button class="btn-ghost btn-sm" style="padding:2px 6px;font-size:11px;" data-queue-chat="${idx}">+ Queue</button>
                </div>` : ""}
            </div>
          `).join("")}
        </div>
        <div class="chat-input-bar">
          <textarea id="chatInput" placeholder="Ask anything or run a command (Shift+Enter for new line)..."></textarea>
          <button class="btn btn-primary" id="chatSendBtn">Send</button>
        </div>
      </div>
    `;
    const stream = document.getElementById("chatStream");
    stream.scrollTop = stream.scrollHeight;

    document.getElementById("chatSendBtn").addEventListener("click", () => {
      const inp = document.getElementById("chatInput");
      const val = inp.value.trim();
      if (!val) return;
      inp.value = "";
      sendChatMessage(val);
    });
    document.getElementById("chatInput").addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        document.getElementById("chatSendBtn").click();
      }
    });
    document.getElementById("clearChatBtn").addEventListener("click", () => {
      state.chat = [{ role: "ai", text: "New chat started. What can I help you create?", engine: "SYSTEM", ts: Date.now() }];
      saveState();
      renderChat(root);
    });
    root.querySelectorAll("[data-copy-chat]").forEach(b => b.addEventListener("click", () => {
      copyText(state.chat[Number(b.dataset.copyChat)].text);
    }));
    root.querySelectorAll("[data-queue-chat]").forEach(b => b.addEventListener("click", () => {
      const m = state.chat[Number(b.dataset.queueChat)];
      addToQueue("AI Terminal Output", "YouTube Shorts", m.text);
    }));
    bindCommonLinks(root);
  }

  async function sendChatMessage(text) {
    const usesByok = (state.ai.provider === "gemini" && state.ai.geminiKey.trim()) || (state.ai.provider === "groq" && state.ai.groqKey.trim());
    const usesServerAi = !usesByok && Boolean(getBackendBase() && backendCaps.ok && backendCaps.aiLiveReady);
    if (!usesServerAi && !(await consumeQuota())) return;
    state.chat.push({ role: "user", text, ts: Date.now() });
    saveState();
    if (state.view === "chat") renderChat(document.getElementById("viewRoot"));

    const sendBtn = document.getElementById("chatSendBtn");
    if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = "Thinking..."; }

    const res = await callAI(
      "You are CipherOS AI, a sharp, practical assistant for creators, marketers and founders. Give crisp, actionable answers in the user's language (Hinglish or English).",
      text,
      "chat"
    );
    state.chat.push({ role: "ai", text: res.text, engine: res.engine, ts: Date.now() });
    saveState();
    if (state.view === "chat") renderChat(document.getElementById("viewRoot"));
  }

  function renderTools(root) {
    const active = TOOLS.find(t => t.id === state.activeTool && !t.isView) || TOOLS[0];
    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title"><span class="prefix">&gt;_</span>Studio Tools</h1>
          <p class="page-sub">Select any module, enter your topic or product, and generate ready-to-post output in seconds.</p>
        </div>
        <button class="btn btn-secondary btn-sm" data-go="poster">Open Poster Lab →</button>
      </div>

      <div class="quick-chips" style="margin-bottom:18px;">
        ${TOOLS.filter(t => !t.isView).map(t => `
          <button class="btn btn-sm ${t.id === active.id ? "btn-primary" : "btn-secondary"}" data-pick-tool="${t.id}">${escapeHtml(t.name)}</button>
        `).join("")}
      </div>

      <div class="grid-2">
        <div class="panel">
          <div class="mono" style="font-size:12px;color:var(--accent);margin-bottom:6px;">TOOL · ${active.id.toUpperCase()}</div>
          <h2 style="margin:0 0 6px;font-size:18px;">${escapeHtml(active.name)}</h2>
          <p style="margin:0 0 16px;font-size:13px;color:var(--ink-secondary);">${escapeHtml(active.desc)}</p>

          <div class="field">
            <label for="toolTopic">Topic / Product / Prompt</label>
            <textarea class="textarea" id="toolTopic" placeholder="${escapeHtml(active.placeholder)}"></textarea>
          </div>
          <div class="form-row">
            <div class="field">
              <label for="toolLang">Language</label>
              <select class="select" id="toolLang">
                <option value="Hinglish">Hinglish (India Viral)</option>
                <option value="English">English (Global)</option>
              </select>
            </div>
            <div class="field">
              <label for="toolPlatform">Platform / Length</label>
              <select class="select" id="toolPlatform">
                <option value="YouTube Shorts">YouTube Shorts (30s)</option>
                <option value="Instagram Reels">Instagram Reels (15-30s)</option>
                <option value="LinkedIn / X">LinkedIn / X Post</option>
                <option value="Blog / Email">Blog / Email</option>
              </select>
            </div>
          </div>
          <button class="btn btn-primary btn-full" id="runToolBtn">Generate</button>
        </div>

        <div class="panel">
          <div class="output-toolbar">
            <span class="mono" style="font-size:12px;color:var(--ink-muted);" id="toolOutEngine">OUTPUT READY</span>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-secondary btn-sm" id="copyToolBtn">Copy</button>
              <button class="btn btn-secondary btn-sm" id="saveQueueToolBtn">+ Queue</button>
              <button class="btn btn-secondary btn-sm" id="sendPosterToolBtn">To Poster</button>
            </div>
          </div>
          <div class="output-box" id="toolOutputBox">${escapeHtml(lastToolOutput || "Enter a topic on the left and click Generate Output.")}</div>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-pick-tool]").forEach(b => b.addEventListener("click", () => {
      state.activeTool = b.dataset.pickTool;
      saveState();
      renderTools(root);
    }));

    document.getElementById("runToolBtn").addEventListener("click", async () => {
      const topic = document.getElementById("toolTopic").value.trim() || active.placeholder.replace(/^e\.g\.,\s*/i, "");
      const usesByok = (state.ai.provider === "gemini" && state.ai.geminiKey.trim()) || (state.ai.provider === "groq" && state.ai.groqKey.trim());
      const usesServerAi = !usesByok && Boolean(getBackendBase() && backendCaps.ok && backendCaps.aiLiveReady);
      if (!usesServerAi && !(await consumeQuota())) return;
      const lang = document.getElementById("toolLang").value;
      const platform = document.getElementById("toolPlatform").value;
      const btn = document.getElementById("runToolBtn");
      btn.disabled = true;
      btn.textContent = "Generating...";

      const sys = `You are CipherOS AI executing module "${active.name}". Write in ${lang}, optimized for ${platform}. Keep formatting crisp and ready to copy-paste.`;
      const eng = activeEngineLabel();
      let res;
      if (eng.live) {
        res = await callAI(sys, topic, active.id);
      } else {
        res = { text: buildTemplate(active.id, topic, { lang, platform }), engine: "TEMPLATE" };
      }
      lastToolOutput = res.text;
      document.getElementById("toolOutputBox").textContent = res.text;
      document.getElementById("toolOutEngine").textContent = `ENGINE: ${res.engine}`;
      btn.disabled = false;
      btn.textContent = "Generate Output >_";
      showToast("Generated!");
    });

    document.getElementById("copyToolBtn").addEventListener("click", () => {
      if (!lastToolOutput) return showToast("Nothing to copy yet");
      copyText(lastToolOutput);
    });
    document.getElementById("saveQueueToolBtn").addEventListener("click", () => {
      if (!lastToolOutput) return showToast("Generate output first");
      const platform = document.getElementById("toolPlatform").value;
      const title = document.getElementById("toolTopic").value.trim() || active.name;
      addToQueue(title.slice(0, 64), platform, lastToolOutput);
    });
    document.getElementById("sendPosterToolBtn").addEventListener("click", () => {
      const t = document.getElementById("toolTopic").value.trim();
      if (t) state.poster.headline = t.slice(0, 44).toUpperCase();
      navigate("poster");
    });
    bindCommonLinks(root);
  }

  function renderPoster(root) {
    const p = state.poster;
    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title"><span class="prefix">&gt;_</span>Poster Studio</h1>
          <p class="page-sub">100% browser-rendered crisp PNG exporter — zero watermark, ₹0 API cost.</p>
        </div>
        <button class="btn btn-primary" id="downloadPosterBtn">Download PNG ↓</button>
      </div>
      <div class="grid-2">
        <div class="panel">
          <div class="field">
            <label for="pSize">Canvas Format</label>
            <select class="select" id="pSize">
              <option value="1080x1080" ${p.size === "1080x1080" ? "selected" : ""}>Instagram / LinkedIn Post (1080×1080)</option>
              <option value="1080x1920" ${p.size === "1080x1920" ? "selected" : ""}>YouTube Short / IG Reel Cover (1080×1920)</option>
              <option value="1280x720" ${p.size === "1280x720" ? "selected" : ""}>YouTube Thumbnail (1280×720)</option>
            </select>
          </div>
          <div class="field">
            <label>Canvas Theme</label>
            <div class="swatch-row">
              ${POSTER_THEMES.map(th => `
                <button class="swatch ${p.theme === th.id ? "active" : ""}" data-theme-id="${th.id}" title="${th.name}" style="background:linear-gradient(135deg, ${th.bg} 50%, ${th.accent} 50%);"></button>
              `).join("")}
            </div>
          </div>
          <div class="field">
            <label for="pKicker">Top Tag / Kicker</label>
            <input class="input mono" id="pKicker" value="${escapeHtml(p.kicker)}" />
          </div>
          <div class="field">
            <label for="pHeadline">Headline (Enter for new line)</label>
            <textarea class="textarea mono" id="pHeadline" style="min-height:80px;">${escapeHtml(p.headline)}</textarea>
          </div>
          <div class="field">
            <label for="pSubtitle">Subtitle</label>
            <input class="input" id="pSubtitle" value="${escapeHtml(p.subtitle)}" />
          </div>
          <div class="field">
            <label for="pBrand">Footer Handle / URL</label>
            <input class="input mono" id="pBrand" value="${escapeHtml(p.brand)}" />
          </div>
        </div>
        <div class="panel">
          <div class="canvas-stage">
            <canvas id="posterCanvas"></canvas>
          </div>
        </div>
      </div>
    `;

    const draw = () => drawPosterCanvas(document.getElementById("posterCanvas"));
    draw();

    ["pSize", "pKicker", "pHeadline", "pSubtitle", "pBrand"].forEach(id => {
      document.getElementById(id).addEventListener("input", e => {
        const key = id === "pSize" ? "size" : id === "pKicker" ? "kicker" : id === "pHeadline" ? "headline" : id === "pSubtitle" ? "subtitle" : "brand";
        state.poster[key] = e.target.value;
        saveState();
        draw();
      });
    });
    root.querySelectorAll("[data-theme-id]").forEach(btn => btn.addEventListener("click", () => {
      state.poster.theme = btn.dataset.themeId;
      saveState();
      root.querySelectorAll("[data-theme-id]").forEach(x => x.classList.toggle("active", x === btn));
      draw();
    }));
    document.getElementById("downloadPosterBtn").addEventListener("click", () => {
      const canvas = document.getElementById("posterCanvas");
      const a = document.createElement("a");
      a.download = `darkplus-${state.poster.size}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      showToast("PNG downloaded!");
    });
  }

  function drawPosterCanvas(canvas) {
    if (!canvas) return;
    const p = state.poster;
    const [W, H] = p.size.split("x").map(Number);
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const th = POSTER_THEMES.find(x => x.id === p.theme) || POSTER_THEMES[0];

    // Background
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle scanlines on dark themes
    if (th.id !== "light" && th.id !== "alabaster") {
      ctx.fillStyle = "rgba(255,255,255,0.022)";
      for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 1);
    }

    // Outer frame card
    const pad = Math.round(Math.min(W, H) * 0.065);
    roundRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 42);
    ctx.fillStyle = th.card;
    ctx.fill();
    ctx.lineWidth = th.id === "alabaster" ? 2 : 4;
    ctx.strokeStyle = th.id === "alabaster" ? "rgba(20,20,19,0.08)" : th.accent;
    ctx.stroke();

    // Terminal dots top left
    const dx = pad + 44, dy = pad + 48;
    if (th.id !== "alabaster") ["#ff5f56", "#ffbd2e", th.accent].forEach((col, i) => {
      ctx.beginPath();
      ctx.arc(dx + i * 26, dy, 7, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });

    const isWide = W > H;
    const cx = W / 2;

    // Kicker pill
    ctx.font = `600 ${isWide ? 22 : 24}px "Inter", sans-serif`;
    const kTxt = (p.kicker || "").toUpperCase();
    const kw = ctx.measureText(kTxt).width + 54;
    const ky = isWide ? pad + 110 : H * 0.24;
    roundRect(ctx, cx - kw / 2, ky, kw, 52, 10);
    ctx.fillStyle = th.bg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = th.accent;
    ctx.stroke();
    ctx.fillStyle = th.accent;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(kTxt, cx, ky + 27);

    // Headline lines
    const lines = (p.headline || "DARKPLUS AI").split("\n").slice(0, 4);
    const maxW = W - pad * 2 - 110;
    let hSize = isWide ? 74 : (H > W ? 86 : 78);
    ctx.font = `700 ${hSize}px "Inter", sans-serif`;
    while (hSize > 38 && lines.some(l => ctx.measureText(l).width > maxW)) {
      hSize -= 4;
      ctx.font = `700 ${hSize}px "Inter", sans-serif`;
    }
    const lh = hSize * 1.18;
    let hy = H * 0.5 - ((lines.length - 1) * lh) / 2 - (isWide ? 10 : 18);
    ctx.fillStyle = th.ink;
    lines.forEach(line => {
      ctx.fillText(line, cx, hy);
      hy += lh;
    });

    // Accent bar
    roundRect(ctx, cx - 75, hy - lh * 0.35 + 20, 150, 7, 4);
    ctx.fillStyle = th.accent;
    ctx.fill();

    // Subtitle
    let sSize = isWide ? 30 : 34;
    ctx.font = `500 ${sSize}px "Inter", sans-serif`;
    while (sSize > 20 && ctx.measureText(p.subtitle || "").width > maxW) {
      sSize -= 2;
      ctx.font = `500 ${sSize}px "Inter", sans-serif`;
    }
    ctx.fillStyle = th.sub;
    ctx.fillText(p.subtitle || "", cx, hy - lh * 0.35 + 78);

    // Bottom handle
    let bSize = isWide ? 22 : 26;
    ctx.font = `600 ${bSize}px "Inter", sans-serif`;
    ctx.fillStyle = th.accent;
    ctx.fillText(p.brand || "", cx, H - pad - 56);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderPromote(root) {
    const promos = getAllPromos();
    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title"><span class="prefix">&gt;_</span>My Apps & Links</h1>
          <p class="page-sub">Built-in cross-promotion engine for your live websites, apps, YouTube channel &amp; affiliate links.</p>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:20px;">
        ${promos.map(p => `
          <div class="promo-card">
            <div class="promo-card-head">
              <h3>${escapeHtml(p.name)}</h3>
              <span class="promo-card-tag">${escapeHtml(p.category)}</span>
            </div>
            <p>${escapeHtml(p.tagline)}</p>
            <div class="copy-row"><span>${escapeHtml(p.url)}</span><button class="btn btn-secondary btn-sm" data-copy-url="${escapeHtml(p.url)}">Copy</button></div>
            <div class="promo-actions">
              <button class="btn btn-primary btn-sm" data-promo-gen="${escapeHtml(p.id)}">Promo Pack</button>
              <button class="btn btn-secondary btn-sm" data-promo-script="${escapeHtml(p.id)}">Short Script</button>
              <button class="btn btn-secondary btn-sm" data-promo-poster="${escapeHtml(p.id)}">Poster PNG</button>
              ${p.custom ? `<button class="btn btn-ghost btn-sm" data-del-promo="${escapeHtml(p.id)}">Remove</button>` : ""}
            </div>
          </div>
        `).join("")}
      </div>

      <div class="panel">
        <h2 style="margin:0 0 12px;font-size:16px;" class="mono">Add Custom App or Affiliate Link</h2>
        <div class="form-row">
          <div class="field"><label for="npName">Project / Affiliate Name</label><input class="input" id="npName" placeholder="e.g., Canva Pro Affiliate" /></div>
          <div class="field"><label for="npCat">Category</label><input class="input" id="npCat" placeholder="e.g., Affiliate / App / Store" /></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="npUrl">Live URL</label><input class="input" id="npUrl" placeholder="https://..." /></div>
          <div class="field"><label for="npTag">Short Pitch</label><input class="input" id="npTag" placeholder="Why users should click this..." /></div>
        </div>
        <button class="btn btn-primary" id="addPromoBtn">+ Add to Promo Hub</button>
      </div>
    `;

    root.querySelectorAll("[data-copy-url]").forEach(b => b.addEventListener("click", () => copyText(b.dataset.copyUrl, "Link copied!")));
    root.querySelectorAll("[data-del-promo]").forEach(b => b.addEventListener("click", () => {
      state.customPromos = state.customPromos.filter(x => x.id !== b.dataset.delPromo);
      saveState();
      renderPromote(root);
      updateChrome();
    }));
    document.getElementById("addPromoBtn").addEventListener("click", () => {
      const name = document.getElementById("npName").value.trim();
      const url = document.getElementById("npUrl").value.trim();
      if (!name || !url.startsWith("http")) return showToast("Enter valid Name & https:// URL");
      state.customPromos.push({
        id: "cust_" + Date.now(),
        name,
        category: document.getElementById("npCat").value.trim() || "Affiliate",
        url,
        tagline: document.getElementById("npTag").value.trim() || `Check out ${name} live.`,
        cta: "Open Link",
        custom: true
      });
      saveState();
      renderPromote(root);
      updateChrome();
      showToast("Added to Promo Hub!");
    });
    bindCommonLinks(root);
  }

  function renderQueue(root) {
    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title"><span class="prefix">&gt;_</span>Schedule Queue</h1>
          <p class="page-sub">Track drafts, copy ready posts &amp; jump directly to YouTube Studio / Instagram. (Direct auto-upload requires official OAuth APIs.)</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" id="exportCsvBtn">Export CSV ↓</button>
          <a class="btn btn-secondary btn-sm" href="https://studio.youtube.com/" target="_blank" rel="noopener">YouTube Studio ↗</a>
          <a class="btn btn-primary btn-sm" data-go="tools">+ Create Draft</a>
        </div>
      </div>

      <div class="queue-list">
        ${state.queue.length === 0 ? `<div class="panel">No items queued yet. Generate a script or promo post and click <strong>+ Queue</strong>.</div>` : ""}
        ${state.queue.map(q => `
          <div class="queue-item">
            <div class="queue-main">
              <div class="queue-title">${escapeHtml(q.title)}</div>
              <div class="queue-meta">${escapeHtml(q.platform)} &bull; ${escapeHtml(q.date)} &bull; <span class="status-pill ${q.status}">${q.status}</span></div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-secondary btn-sm" data-q-copy="${q.id}">Copy</button>
              <button class="btn btn-secondary btn-sm" data-q-next="${q.id}">${q.status === "draft" ? "Mark Ready" : q.status === "ready" ? "Mark Posted" : "Re-draft"}</button>
              <button class="btn btn-ghost btn-sm" data-q-del="${q.id}">Delete</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;

    root.querySelectorAll("[data-q-copy]").forEach(b => b.addEventListener("click", () => {
      const q = state.queue.find(x => x.id === b.dataset.qCopy);
      if (q) copyText(q.text, "Post copied!");
    }));
    root.querySelectorAll("[data-q-next]").forEach(b => b.addEventListener("click", () => {
      const q = state.queue.find(x => x.id === b.dataset.qNext);
      if (!q) return;
      q.status = q.status === "draft" ? "ready" : q.status === "ready" ? "posted" : "draft";
      saveState();
      renderQueue(root);
    }));
    root.querySelectorAll("[data-q-del]").forEach(b => b.addEventListener("click", () => {
      state.queue = state.queue.filter(x => x.id !== b.dataset.qDel);
      saveState();
      renderQueue(root);
    }));
    document.getElementById("exportCsvBtn").addEventListener("click", () => {
      const rows = [["Title", "Platform", "Date", "Status", "Text"]];
      state.queue.forEach(q => rows.push([q.title, q.platform, q.date, q.status, q.text]));
      const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "darkplus-queue.csv";
      a.click();
      showToast("CSV exported!");
    });
    bindCommonLinks(root);
  }

  function renderPricing(root) {
    const p = CFG.pricing[state.region];
    const autoReady = CFG.payments.autoRenewBackendReady;
    const isAnnual = state.billingCycle === "annual";
    const amt = isAnnual ? p.annual : p.monthly;
    const period = isAnnual ? "/yr" : "/mo";
    const ownerAmt = state.user.role === "owner" || isOwnerEmail(state.user.email);

    root.innerHTML = `
      <div class="page-head">
        <div>
          <div style="display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;color:var(--ok);background:var(--ok-soft);padding:3px 10px;border-radius:999px;margin-bottom:8px;">● LIVE PAYMENT MODE &bull; TEST MODE OFF</div>
          <h1 class="page-title">Plans &amp; Billing</h1>
          <p class="page-sub">7-day limited free trial first — full payment in advance before unlocking Pro. Strict No-Refund policy after activation.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <div class="segmented">
            <button class="${state.region === "IN" ? "active" : ""}" data-region="IN">India (₹)</button>
            <button class="${state.region === "GLOBAL" ? "active" : ""}" data-region="GLOBAL">Global ($)</button>
          </div>
          <div class="segmented">
            <button class="${!isAnnual ? "active" : ""}" data-cycle="monthly">Monthly</button>
            <button class="${isAnnual ? "active" : ""}" data-cycle="annual">Annual</button>
          </div>
        </div>
      </div>

      <div class="pricing-grid">
        <div class="price-card">
          <div class="mono" style="font-size:12px;color:var(--warn);">7-Day Free Trial</div>
          <div class="price-amt">${p.symbol}0 <span>/ 7 days</span></div>
          <ul class="price-list">
            <li>✓ Access all 8 Studio Tools</li>
            <li>✓ ${CFG.trialDailyLimit} AI runs / day limit</li>
            <li>✓ Poster Lab PNG export</li>
            <li>✓ Schedule Queue (local)</li>
            <li>✕ Auto-locks after Day 7</li>
          </ul>
          <button class="btn btn-secondary btn-full" data-go="home">Continue Trial</button>
        </div>

        <div class="price-card featured">
          <div class="mono" style="font-size:12px;color:var(--accent);">Pro ${isAnnual ? `(${p.annualSave})` : ""}</div>
          <div class="price-amt">${p.symbol}${amt} <span>${period}</span></div>
          <ul class="price-list">
            <li>✓ All 8 Studio Tools unlocked</li>
            <li>✓ Unlimited app-side runs</li>
            <li>✓ Custom Promo Hub links</li>
            <li>✓ Gemini / Groq live key slot</li>
            <li>✓ Full advance • No refund</li>
          </ul>
          <button class="btn btn-primary btn-full" id="buyProBtn">${autoReady ? "Subscribe (Auto-Renew)" : "Pay Advance & Unlock"}</button>
        </div>

        <div class="price-card">
          <div class="mono" style="font-size:12px;color:var(--cyan);">Owner</div>
          <div class="price-amt">${p.symbol}0 <span>/ forever</span></div>
          <ul class="price-list">
            <li>✓ Verified owner email only</li>
            <li>✓ Zero app-side limits</li>
            <li>✓ All network promo slots</li>
            <li>✓ Admin control ready</li>
            <li>✓ ${ownerAmt ? "ACTIVE ON THIS SESSION" : "Owner Sign-In Required"}</li>
          </ul>
          <button class="btn btn-secondary btn-full" id="ownerLoginShortcut">${ownerAmt ? "Owner Active" : "Owner Sign In"}</button>
        </div>
      </div>

      <div class="notice-box" style="margin-bottom:14px;">
        <strong>Full Payment in Advance &amp; No-Refund Policy:</strong> All paid plans require 100% advance payment prior to activation. Because every user receives a <strong>7-day free trial</strong> to test all features first, <strong>all payments are strictly non-refundable</strong> once activated. Review full details in <a href="./terms.html">Terms &amp; Refund Policy</a>.
      </div>
      <div class="info-box">
        <strong>Auto-Renewal Status:</strong> ${autoReady
          ? "Razorpay Subscriptions API (UPI AutoPay / Card auto-renewal) is active on the configured backend."
          : "Live payment links (<strong>UPI + razorpay.me/@puneet6573</strong>) currently process <strong>one-time advance payments</strong>. True automatic recurring billing (UPI AutoPay / Card Auto-Renew) unlocks automatically after deploying <code>server/razorpay-subscriptions-example.js</code> with live Razorpay API keys."}
      </div>
    `;

    root.querySelectorAll("[data-region]").forEach(b => b.addEventListener("click", () => {
      state.region = b.dataset.region;
      saveState();
      renderPricing(root);
    }));
    root.querySelectorAll("[data-cycle]").forEach(b => b.addEventListener("click", () => {
      state.billingCycle = b.dataset.cycle;
      saveState();
      renderPricing(root);
    }));
    document.getElementById("buyProBtn").addEventListener("click", () => openCheckoutModal(amt, p.symbol, period, p.currency));
    document.getElementById("ownerLoginShortcut").addEventListener("click", () => openAuthModal());
    bindCommonLinks(root);
  }

  function renderSettings(root) {
    const sbConnected = sbConfigured();
    const sbStatusText = !sbConnected
      ? "Not configured"
      : sbSchemaState === "ready"
        ? "✓ Connected & Server Quota Active"
        : sbSchemaState === "needs_sql"
          ? "Connected — Run supabase/schema.sql once in SQL Editor"
          : "Checking Supabase...";
    const base = getBackendBase();
    const aiStatusText = (state.ai.provider === "gemini" && state.ai.geminiKey.trim())
      ? "✓ BYOK Gemini Live (local)"
      : (state.ai.provider === "groq" && state.ai.groqKey.trim())
        ? "✓ BYOK Groq Live (local)"
        : backendCaps.ok && backendCaps.aiLiveReady
          ? `✓ Server Proxy Live (${backendCaps.geminiReady ? "Gemini" : ""}${backendCaps.geminiReady && backendCaps.groqReady ? " + " : ""}${backendCaps.groqReady ? "Groq" : ""})`
          : "Template Mode (add free BYOK key or Backend URL)";
    const subsReady = isLiveSubsReady();
    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title"><span class="prefix">&gt;_</span>Settings & API Keys</h1>
          <p class="page-sub">Plug in a free Gemini/Groq API key (stored ONLY inside your browser) or connect your deployed Render backend for server-side AI &amp; auto-renewal.</p>
        </div>
      </div>

      <div class="grid-2">
        <div class="panel">
          <h2 class="mono" style="margin:0 0 12px;font-size:15px;">AI Engine</h2>
          <div class="field">
            <label for="setProvider">Active Engine</label>
            <select class="select" id="setProvider">
              <option value="template" ${state.ai.provider === "template" ? "selected" : ""}>Auto (Server Proxy if set, else Template)</option>
              <option value="gemini" ${state.ai.provider === "gemini" ? "selected" : ""}>Google Gemini Free Tier (BYOK — 3.8 Flash)</option>
              <option value="groq" ${state.ai.provider === "groq" ? "selected" : ""}>Groq Free Tier (BYOK — gpt-oss-120b)</option>
            </select>
          </div>
          <div class="field">
            <label for="setGemini">Gemini API Key (optional, local only)</label>
            <input class="input mono" type="password" id="setGemini" value="${escapeHtml(state.ai.geminiKey)}" placeholder="AIza... or AI Studio auth key" />
          </div>
          <div class="field">
            <label for="setGroq">Groq API Key (optional, local only)</label>
            <input class="input mono" type="password" id="setGroq" value="${escapeHtml(state.ai.groqKey)}" placeholder="gsk_..." />
          </div>
          <div class="field">
            <label for="setBackendUrl">CipherOS AI Backend URL (optional Render URL)</label>
            <input class="input mono" type="url" id="setBackendUrl" value="${escapeHtml(state.ai.backendUrl)}" placeholder="https://darkplus-ai-backend.onrender.com" />
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button class="btn btn-primary" id="saveAiBtn">Save &amp; Test Live</button>
            <span id="aiKeyTestStatus" style="font-size:12px;color:var(--ink-muted);"></span>
          </div>
          <p style="font-size:11.5px;color:var(--ink-muted);margin-top:10px;">
            Free keys (no card required): <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> &bull; <a href="https://console.groq.com/keys" target="_blank" rel="noopener">Groq Console</a>.
          </p>
        </div>

        <div class="panel">
          <h2 class="mono" style="margin:0 0 12px;font-size:15px;">Live Upgrade Status</h2>
          <div class="info-box" style="margin-bottom:10px;">
            <strong>1. Supabase Owner / 7-Day Lock:</strong> ${escapeHtml(sbStatusText)}
          </div>
          <div class="info-box" style="margin-bottom:10px;">
            <strong>2. Live AI Engine:</strong> <span id="liveAiCardStatus">${escapeHtml(aiStatusText)}</span>
          </div>
          <div class="info-box" style="margin-bottom:12px;">
            <strong>3. Auto-Renew Subscriptions:</strong> <span id="liveSubsCardStatus">${subsReady ? "✓ LIVE RAZORPAY SUBSCRIPTIONS ACTIVE" : "Direct Live Advance (UPI + razorpay.me/@puneet6573)"}</span>
          </div>
          <div class="field">
            <label>Current Session</label>
            <div class="copy-row">
              <span>${escapeHtml(state.user.email || "Not signed in (Trial Guest)")} — ${escapeHtml(getPlanStatus().label)}</span>
              <button class="btn btn-secondary btn-sm" id="settingsAuthBtn">${state.user.signedIn ? "Manage" : "Sign In"}</button>
            </div>
          </div>
          ${base ? `<div style="font-size:11.5px;color:var(--ink-muted);margin-bottom:10px;">Backend: <code>${escapeHtml(base)}</code> (${backendCaps.ok ? "online" : "offline"})</div>` : ""}
          <button class="btn btn-secondary btn-sm" id="resetLocalBtn">Reset Local Demo Data</button>
        </div>
      </div>

      <div class="panel" style="margin-top:16px;">
        <h2 style="margin:0 0 10px;font-size:16px;">Share Honest Feedback or Review</h2>
        <p style="font-size:13px;color:var(--ink-secondary);margin:0 0 12px;">Your review is uploaded directly to our live feedback board — no email app needed.</p>
        <div class="form-row">
          <div class="field"><label for="dpRevName">Your Name</label><input class="input" id="dpRevName" placeholder="e.g., Arjun" maxlength="70" /></div>
          <div class="field"><label for="dpRevStars">Rating</label><select class="select" id="dpRevStars"><option value="5">5 ★</option><option value="4">4 ★</option><option value="3">3 ★</option><option value="2">2 ★</option><option value="1">1 ★</option></select></div>
        </div>
        <div class="field"><label for="dpRevText">Review / Feedback</label><textarea class="textarea" id="dpRevText" placeholder="Tell us what works or what we should improve..." maxlength="1000"></textarea></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <button class="btn btn-primary" id="dpRevSubmit">Upload Review Online</button>
          <a class="btn btn-secondary btn-sm" href="https://mail.google.com/mail/?view=cm&to=Ghaintyaar5@gmail.com&su=DarkPlus%20AI%20Feedback" target="_blank" rel="noopener">Open Gmail Web ↗</a>
          <span id="dpRevStatus" style="font-size:12.5px;color:var(--ink-muted);"></span>
        </div>
      </div>
    `;

    document.getElementById("saveAiBtn").addEventListener("click", async () => {
      const gKey = document.getElementById("setGemini").value.trim();
      const qKey = document.getElementById("setGroq").value.trim();
      let prov = document.getElementById("setProvider").value;
      if (prov === "template" && gKey) prov = "gemini";
      else if (prov === "template" && qKey) prov = "groq";

      state.ai.provider = prov;
      state.ai.geminiKey = gKey;
      state.ai.groqKey = qKey;
      state.ai.backendUrl = document.getElementById("setBackendUrl").value.trim().replace(/\/$/, "");
      document.getElementById("setProvider").value = prov;
      saveState();
      updateChrome();

      const btn = document.getElementById("saveAiBtn");
      const statusEl = document.getElementById("aiKeyTestStatus");
      const aiCardEl = document.getElementById("liveAiCardStatus");
      const subsCardEl = document.getElementById("liveSubsCardStatus");
      btn.disabled = true;
      btn.textContent = "Checking...";
      statusEl.style.color = "var(--ink-muted)";
      statusEl.textContent = "Testing connection...";
      try {
        await fetchBackendStatus(true);
        if (subsCardEl) {
          subsCardEl.textContent = isLiveSubsReady()
            ? "✓ LIVE RAZORPAY SUBSCRIPTIONS ACTIVE"
            : "Direct Live Advance (UPI + razorpay.me/@puneet6573)";
        }
        if (prov === "gemini" && gKey) {
          if (aiCardEl) aiCardEl.textContent = "Testing Gemini key...";
          const ping = await callGeminiDirect(gKey, "Reply with OK only.", "OK");
          statusEl.style.color = "var(--ok)";
          statusEl.textContent = `✓ Live: ${ping.engine}`;
          if (aiCardEl) aiCardEl.textContent = `✓ BYOK ${ping.engine} (local)`;
          showToast("Gemini key verified live!");
        } else if (prov === "groq" && qKey) {
          if (aiCardEl) aiCardEl.textContent = "Testing Groq key...";
          const ping = await callGroqDirect(qKey, "Reply with OK only.", "OK");
          statusEl.style.color = "var(--ok)";
          statusEl.textContent = `✓ Live: ${ping.engine}`;
          if (aiCardEl) aiCardEl.textContent = `✓ BYOK ${ping.engine} (local)`;
          showToast("Groq key verified live!");
        } else if (backendCaps.ok && backendCaps.aiLiveReady) {
          statusEl.style.color = "var(--ok)";
          statusEl.textContent = "✓ Backend AI proxy live!";
          if (aiCardEl) aiCardEl.textContent = "✓ Server Proxy Live";
          showToast("Backend AI proxy verified!");
        } else {
          statusEl.style.color = "var(--ink-muted)";
          statusEl.textContent = "Saved (Template Mode — enter a key or Backend URL).";
          if (aiCardEl) aiCardEl.textContent = "Template Mode (add free BYOK key or Backend URL)";
          showToast("Engine & backend status updated!");
        }
      } catch (err) {
        statusEl.style.color = "var(--danger)";
        statusEl.textContent = `Key error: ${err.message}`;
        if (aiCardEl) aiCardEl.textContent = `Error: ${err.message}`;
        showToast("Key test failed — check error text");
      } finally {
        btn.disabled = false;
        btn.textContent = "Save & Test Live";
      }
    });
    document.getElementById("settingsAuthBtn").addEventListener("click", openAuthModal);
    document.getElementById("resetLocalBtn").addEventListener("click", () => {
      localStorage.removeItem(STORE_KEY);
      state = loadState();
      saveState();
      updateChrome();
      renderSettings(root);
      showToast("Local state reset");
    });
    document.getElementById("dpRevSubmit").addEventListener("click", async () => {
      const name = document.getElementById("dpRevName").value.trim();
      const text = document.getElementById("dpRevText").value.trim();
      const stars = Number(document.getElementById("dpRevStars").value) || 5;
      const st = document.getElementById("dpRevStatus");
      const btn = document.getElementById("dpRevSubmit");
      if (name.length < 2 || text.length < 5) return showToast("Enter name & 5+ chars");
      btn.disabled = true; btn.textContent = "Uploading...";
      try {
        const res = await fetch("https://qsjkwsbdmbptxfppfuxj.supabase.co/rest/v1/reviews", {
          method: "POST",
          headers: {
            apikey: "sb_publishable_cFF5jIOnLFfJpyvM1aB3uA_NzHChNJx",
            "Content-Type": "application/json",
            Prefer: "return=representation"
          },
          body: JSON.stringify({ name: `${name} (CipherOS AI)`.slice(0, 80), text, stars })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        document.getElementById("dpRevName").value = "";
        document.getElementById("dpRevText").value = "";
        st.style.color = "var(--ok)";
        st.textContent = "✓ Review uploaded successfully!";
        showToast("Review uploaded!");
      } catch (err) {
        st.style.color = "var(--danger)";
        st.textContent = `Upload failed (${err.message}). Try Gmail Web.`;
      } finally {
        btn.disabled = false; btn.textContent = "Upload Review Online";
      }
    });
  }

  function openAuthModal() {
    const sbConnected = sbConfigured();
    const modal = document.getElementById("modalRoot");
    modal.innerHTML = `
      <div class="modal-backdrop" id="authBackdrop">
        <div class="modal-card">
          <div class="modal-head">
            <h2>${state.user.signedIn ? "Account Session" : "Sign In / Start 7-Day Trial"}</h2>
            <button class="icon-btn" id="closeModalBtn">✕</button>
          </div>
          ${!sbConnected
            ? `<div class="notice-box" style="margin-bottom:14px;"><strong>Local Preview Mode:</strong> Connect your free Supabase project inside <code>config.js</code> + run <code>supabase/schema.sql</code> to enforce server-side Owner login &amp; 7-day trial locks for public users.</div>`
            : sbSchemaState === "needs_sql"
              ? `<div class="notice-box" style="margin-bottom:14px;"><strong>Supabase Connected — 1 Step Left:</strong> Paste &amp; run <code>supabase/schema.sql</code> in Supabase SQL Editor to activate server-side Owner &amp; 7-day trial locks.</div>`
              : `<div class="info-box" style="margin-bottom:14px;"><strong>Server-Side Auth Active:</strong> Sign in with Supabase email &amp; password. Owner emails get unlimited access automatically.</div>`}
          <div class="field">
            <label for="authEmail">Email Address</label>
            <input class="input" id="authEmail" type="email" value="${escapeHtml(state.user.email)}" placeholder="you@gmail.com" />
          </div>
          <div class="field">
            <label for="authPass">Password ${sbConnected ? "" : "(ignored in preview mode)"}</label>
            <input class="input" id="authPass" type="password" placeholder="••••••••" />
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
            <button class="btn btn-primary" style="flex:1;" id="authLoginSubmit">${state.user.signedIn ? "Update Session" : "Sign In"}</button>
            ${sbConnected ? `<button class="btn btn-secondary" id="authSignupSubmit">Sign Up</button>` : ""}
            ${state.user.signedIn ? `<button class="btn btn-ghost" id="authLogoutBtn">Sign Out</button>` : ""}
          </div>
        </div>
      </div>
    `;
    const close = () => { modal.innerHTML = ""; };
    document.getElementById("closeModalBtn").addEventListener("click", close);
    document.getElementById("authBackdrop").addEventListener("click", e => { if (e.target.id === "authBackdrop") close(); });

    document.getElementById("authLoginSubmit").addEventListener("click", async () => {
      const email = document.getElementById("authEmail").value.trim().toLowerCase();
      const pass = document.getElementById("authPass").value;
      if (!email || !email.includes("@")) return showToast("Enter a valid email");

      if (sbConnected) {
        if (!pass || pass.length < 6) return showToast("Enter your password (6+ chars)");
        try {
          const res = await fetch(`${CFG.supabase.url}/auth/v1/token?grant_type=password`, {
            method: "POST",
            headers: { "Content-Type": "application/json", apikey: CFG.supabase.anonKey },
            body: JSON.stringify({ email, password: pass })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error_description || data.msg || "Login failed");
          await applySignedInUser(email, data.access_token ? data : null);
          close();
        } catch (err) {
          showToast(err.message);
        }
      } else {
        await applySignedInUser(email, null);
        close();
      }
    });

    const su = document.getElementById("authSignupSubmit");
    if (su) su.addEventListener("click", async () => {
      const email = document.getElementById("authEmail").value.trim().toLowerCase();
      const pass = document.getElementById("authPass").value;
      if (!email || !email.includes("@") || pass.length < 6) {
        return showToast("Enter valid email & 6+ char password");
      }
      try {
        const res = await fetch(`${CFG.supabase.url}/auth/v1/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: CFG.supabase.anonKey },
          body: JSON.stringify({ email, password: pass })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.msg || data.error_description || "Signup failed");
        if (data.access_token) {
          await applySignedInUser(email, data);
          showToast("Account created & signed in!");
        } else {
          showToast("Account created! Check email to verify.");
        }
        close();
      } catch (err) { showToast(err.message); }
    });

    const lo = document.getElementById("authLogoutBtn");
    if (lo) lo.addEventListener("click", async () => {
      if (sbConnected && sbSession?.access_token) {
        fetch(`${CFG.supabase.url}/auth/v1/logout`, {
          method: "POST",
          headers: { apikey: CFG.supabase.anonKey, Authorization: `Bearer ${sbSession.access_token}` }
        }).catch(() => {});
      }
      saveSbSession(null);
      state.user = { email: "", name: "Guest", role: "trial", signedIn: false, trialStartedAt: state.user.trialStartedAt };
      saveState();
      updateChrome();
      renderView();
      close();
      showToast("Signed out");
    });
  }

  async function applySignedInUser(email, sessionData) {
    if (sessionData && sessionData.access_token) {
      saveSbSession({
        access_token: sessionData.access_token,
        refresh_token: sessionData.refresh_token || "",
        expires_at: sessionData.expires_at || (Math.floor(Date.now() / 1000) + 3600)
      });
      const synced = await syncProfileFromSupabase();
      if (synced) {
        renderView();
        showToast(state.user.role === "owner" ? "Owner unlimited mode verified!" : "Signed in — server quota active");
        return;
      }
    }
    const owner = isOwnerEmail(email);
    state.user = {
      email,
      name: owner ? "Puneet (Owner)" : email.split("@")[0],
      role: owner ? "owner" : (state.user.role === "pro" ? "pro" : "trial"),
      signedIn: true,
      trialStartedAt: state.user.trialStartedAt || Date.now()
    };
    saveState();
    updateChrome();
    renderView();
    showToast(owner ? "Owner unlimited mode active!" : "Signed in — 7-day trial active");
  }

  function openPaywallModal(msg) {
    const modal = document.getElementById("modalRoot");
    modal.innerHTML = `
      <div class="modal-backdrop" id="pwBackdrop">
        <div class="modal-card">
          <div class="modal-head">
            <h2>Upgrade Required</h2>
            <button class="icon-btn" id="closePwBtn">✕</button>
          </div>
          <p style="font-size:13.5px;color:var(--ink-secondary);margin-top:0;">${escapeHtml(msg)}</p>
          <div class="notice-box" style="margin-bottom:14px;">
            Full payment in advance &bull; Strict <strong>No-Refund Policy</strong> after activation.
          </div>
          <button class="btn btn-primary btn-full" id="goPricingFromPw">View Plans &amp; Pay Advance</button>
        </div>
      </div>
    `;
    const close = () => { modal.innerHTML = ""; };
    document.getElementById("closePwBtn").addEventListener("click", close);
    document.getElementById("pwBackdrop").addEventListener("click", e => { if (e.target.id === "pwBackdrop") close(); });
    document.getElementById("goPricingFromPw").addEventListener("click", () => { close(); navigate("pricing"); });
  }

  function openCheckoutModal(amt, symbol, period, currency) {
    const modal = document.getElementById("modalRoot");
    const autoReady = isLiveSubsReady();
    const apiBase = getBackendBase();
    const upiUrl = `upi://pay?pa=${encodeURIComponent(CFG.payments.upiId)}&pn=${encodeURIComponent(CFG.payments.upiPayeeName)}&am=${amt}&cu=INR&tn=${encodeURIComponent("CipherOS AI Pro Advance")}`;
    modal.innerHTML = `
      <div class="modal-backdrop" id="coBackdrop">
        <div class="modal-card">
          <div class="modal-head">
            <h2>Advance Checkout (${symbol}${amt}${period})</h2>
            <button class="icon-btn" id="closeCoBtn">✕</button>
          </div>
          <div style="display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:var(--ok);background:var(--ok-soft);padding:3px 10px;border-radius:999px;margin-bottom:10px;">
            ● LIVE PAYMENT (${autoReady ? "AUTO-RENEW ACTIVE" : "DIRECT ADVANCE • TEST OFF"})
          </div>
          <div class="notice-box" style="margin-bottom:12px;">
            <strong>Policy Disclosure:</strong> Full ${symbol}${amt} (${currency}) payment is collected <strong>in advance</strong>. Strictly <strong>no refunds</strong> once Pro access is activated.
          </div>
          <label class="check-row">
            <input type="checkbox" id="agreeNoRefund" />
            <span>I have tested the 7-day trial and agree to the <strong>Full Advance Payment &amp; Strict No-Refund Policy</strong> (<a href="./terms.html" target="_blank">read terms</a>).</span>
          </label>
          <div id="payActionsWrap" style="opacity:0.45;pointer-events:none;transition:opacity 0.2s ease;">
            ${autoReady ? `
              <button class="btn btn-primary btn-full" id="startAutoRenewBtn" style="margin-bottom:10px;">Start Auto-Renew Subscription (${symbol}${amt}${period})</button>
            ` : ""}
            ${currency === "INR" ? `
              <div class="field">
                <label>Option 1 — Direct UPI (Live • 0% Fee)</label>
                <div class="copy-row">
                  <span>${escapeHtml(CFG.payments.upiId)}</span>
                  <button class="btn btn-secondary btn-sm" id="copyUpiBtn">Copy</button>
                </div>
              </div>
              <a class="btn btn-primary btn-full" href="${upiUrl}" style="margin-bottom:10px;">Open GPay / PhonePe / Paytm (₹${amt})</a>
            ` : ""}
            <a class="btn btn-secondary btn-full" href="${escapeHtml(CFG.payments.razorpayMeUrl)}" target="_blank" rel="noopener" style="margin-bottom:12px;">Pay via Razorpay.me (Live Cards / UPI / Global) ↗</a>

            <div style="border-top:1px solid var(--border);padding-top:12px;">
              <div class="field" style="margin-bottom:8px;">
                <label for="payEmail">Your Account Email</label>
                <input class="input" id="payEmail" type="email" value="${escapeHtml(state.user.email)}" placeholder="you@gmail.com" />
              </div>
              <div class="field" style="margin-bottom:10px;">
                <label for="payUtr">UTR / Razorpay Payment Reference ID</label>
                <input class="input mono" id="payUtr" placeholder="e.g., 436128945102 or pay_..." />
              </div>
              <button class="btn btn-secondary btn-full" id="submitUtrBtn">Copy Receipt &amp; Open Gmail Web</button>
              <p style="font-size:11.5px;color:var(--ink-muted);margin:8px 0 0;">
                Saves &amp; copies your receipt and opens Gmail Web Compose for <strong>${escapeHtml(CFG.supportEmail)}</strong> (manual activation until live Razorpay Subscriptions keys are deployed on Render).
              </p>
            </div>
          </div>
        </div>
      </div>
    `;
    const close = () => { modal.innerHTML = ""; };
    document.getElementById("closeCoBtn").addEventListener("click", close);
    document.getElementById("coBackdrop").addEventListener("click", e => { if (e.target.id === "coBackdrop") close(); });
    document.getElementById("agreeNoRefund").addEventListener("change", e => {
      const wrap = document.getElementById("payActionsWrap");
      wrap.style.opacity = e.target.checked ? "1" : "0.45";
      wrap.style.pointerEvents = e.target.checked ? "auto" : "none";
    });
    const cupi = document.getElementById("copyUpiBtn");
    if (cupi) cupi.addEventListener("click", () => copyText(CFG.payments.upiId, "UPI ID copied!"));

    const subBtn = document.getElementById("startAutoRenewBtn");
    if (subBtn) subBtn.addEventListener("click", async () => {
      const email = document.getElementById("payEmail").value.trim() || state.user.email;
      if (!email || !email.includes("@")) return showToast("Enter your account email first");
      try {
        subBtn.disabled = true;
        subBtn.textContent = "Creating subscription...";
        const res = await fetch(`${apiBase}/api/create-subscription`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, currency, cycle: state.billingCycle, noRefundAccepted: true })
        });
        const data = await res.json();
        if (!res.ok || !data.shortUrl) throw new Error(data.error || "Unable to create live subscription");
        window.open(data.shortUrl, "_blank", "noopener");
      } catch (err) {
        showToast(err.message);
      } finally {
        subBtn.disabled = false;
        subBtn.textContent = `Start Auto-Renew Subscription (${symbol}${amt}${period})`;
      }
    });

    document.getElementById("submitUtrBtn").addEventListener("click", () => {
      const email = document.getElementById("payEmail").value.trim();
      const utr = document.getElementById("payUtr").value.trim();
      if (!email || !email.includes("@") || utr.length < 6) {
        return showToast("Enter valid email & UTR / Payment ID");
      }
      const receipts = JSON.parse(localStorage.getItem("cipheros_payment_refs") || "[]");
      receipts.unshift({ email, utr, amount: `${symbol}${amt}${period}`, currency, noRefundAccepted: true, ts: new Date().toISOString() });
      localStorage.setItem("cipheros_payment_refs", JSON.stringify(receipts));
      const subj = `CipherOS AI Pro Payment Verification — ${symbol}${amt}${period}`;
      const bodyText =
        `Hi Puneet,\n\nI have completed my advance payment for CipherOS AI Pro.\n` +
        `Account Email: ${email}\nPlan: ${symbol}${amt}${period} (${currency})\nUTR / Payment ID: ${utr}\n` +
        `No-Refund Policy Accepted: YES\nDate: ${new Date().toISOString()}\n\nPlease verify and activate Pro access.`;
      const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(CFG.supportEmail)}&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(bodyText)}`;
      copyText(bodyText, "Payment receipt copied!");
      window.open(gmailUrl, "_blank", "noopener");
      showToast("Receipt saved & copied! Send via Gmail Web.");
      close();
    });
  }

  function addToQueue(title, platform, text) {
    state.queue.unshift({
      id: "q_" + Date.now(),
      title: title || "Draft Post",
      platform: platform || "YouTube Shorts",
      date: todayStr(),
      status: "draft",
      text: text || ""
    });
    saveState();
    showToast("Added to Schedule Queue!");
  }

  function bindCommonLinks(root) {
    root.querySelectorAll("[data-go]").forEach(el => el.addEventListener("click", () => navigate(el.dataset.go)));
    root.querySelectorAll("[data-launch-tool]").forEach(el => el.addEventListener("click", () => {
      const id = el.dataset.launchTool;
      if (id === "poster") return navigate("poster");
      state.activeTool = id;
      navigate("tools");
    }));
    root.querySelectorAll("[data-chip]").forEach(el => el.addEventListener("click", () => {
      const [tid, prompt] = el.dataset.chip.split(":");
      state.activeTool = tid;
      lastToolOutput = buildTemplate(tid, prompt);
      navigate("tools");
      setTimeout(() => {
        const box = document.getElementById("toolTopic");
        if (box) box.value = prompt;
      }, 20);
    }));
    root.querySelectorAll("[data-promo-gen]").forEach(el => el.addEventListener("click", () => {
      const p = getAllPromos().find(x => x.id === el.dataset.promoGen);
      if (!p) return;
      state.activeTool = "promo";
      lastToolOutput = buildTemplate("promo", p.name);
      navigate("tools");
      setTimeout(() => {
        const box = document.getElementById("toolTopic");
        if (box) box.value = `${p.name} — ${p.tagline}`;
      }, 20);
    }));
    root.querySelectorAll("[data-promo-script]").forEach(el => el.addEventListener("click", () => {
      const p = getAllPromos().find(x => x.id === el.dataset.promoScript);
      if (!p) return;
      state.activeTool = "script";
      lastToolOutput = buildTemplate("script", `${p.name} (${p.url})`);
      navigate("tools");
    }));
    root.querySelectorAll("[data-promo-poster]").forEach(el => el.addEventListener("click", () => {
      const p = getAllPromos().find(x => x.id === el.dataset.promoPoster);
      if (!p) return;
      state.poster.kicker = `${p.category}`;
      state.poster.headline = p.name.toUpperCase();
      state.poster.subtitle = p.tagline.slice(0, 52);
      state.poster.brand = p.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
      saveState();
      navigate("poster");
    }));
  }

  // Global bindings
  function init() {
    document.querySelectorAll("[data-view]").forEach(btn => {
      btn.addEventListener("click", () => navigate(btn.getAttribute("data-view")));
    });
    document.getElementById("themeToggleBtn").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      updateChrome();
    });
    document.getElementById("authBtn").addEventListener("click", openAuthModal);
    document.getElementById("topUpgradeBtn").addEventListener("click", () => navigate("pricing"));
    document.getElementById("engineStatusBtn").addEventListener("click", () => navigate("settings"));
    document.getElementById("footerYear").textContent = String(new Date().getFullYear());
    document.addEventListener("click", e => {
      const go = e.target.closest("[data-nav-go]");
      if (go) navigate(go.dataset.navGo);
    });

    updateChrome();
    renderView();
    checkSupabaseSchema();
    fetchBackendStatus();
    if (sbSession?.access_token) syncProfileFromSupabase();
  }

  init();
})();
