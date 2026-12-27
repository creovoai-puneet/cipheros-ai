/**
 * DarkPlus AI — Zero-Dependency Production Server
 *   1. Live AI Proxy (Gemini 2.0 Flash / Groq Llama 3.3) with server-side Supabase JWT + 7-day quota enforcement
 *   2. Live Razorpay Subscriptions (Test Mode STRICTLY OFF — refuses rzp_test_*)
 *   3. HMAC-verified Razorpay Webhook -> updates darkplus_profiles & logs darkplus_payments
 *
 * Deploy on Render Free using render.yaml (set secret env vars in Render Dashboard — NEVER commit keys!):
 *   SUPABASE_URL=https://qsjkwsbdmbptxfppfuxj.supabase.co
 *   SUPABASE_ANON_KEY=sb_publishable_...
 *   SUPABASE_SERVICE_ROLE_KEY=...
 *   GEMINI_API_KEY=...
 *   GROQ_API_KEY=...
 *   RAZORPAY_KEY_ID=rzp_live_...
 *   RAZORPAY_KEY_SECRET=...
 *   RAZORPAY_WEBHOOK_SECRET=...
 *   RAZORPAY_PLAN_ID_INR_MONTHLY=plan_...
 *   RAZORPAY_PLAN_ID_INR_ANNUAL=plan_...
 *   RAZORPAY_PLAN_ID_USD_MONTHLY=plan_...
 *   RAZORPAY_PLAN_ID_USD_ANNUAL=plan_...
 *   ALLOWED_ORIGIN=https://creovoai-puneet.github.io
 */
import http from "node:http";
import { verifyRazorpayWebhookSignature } from "./razorpay-subscriptions-example.js";

const PORT = Number(process.env.PORT || 10000);
const KEY_ID = (process.env.RAZORPAY_KEY_ID || "").trim();
const KEY_SECRET = (process.env.RAZORPAY_KEY_SECRET || "").trim();
const WEBHOOK_SECRET = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
const SUPABASE_URL = (process.env.SUPABASE_URL || "").trim().replace(/\/$/, "");
const SUPABASE_ANON_KEY = (process.env.SUPABASE_ANON_KEY || "").trim();
const SUPABASE_SERVICE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || "").trim();
const GROQ_API_KEY = (process.env.GROQ_API_KEY || "").trim();
const ALLOWED_ORIGIN = (process.env.ALLOWED_ORIGIN || "https://creovoai-puneet.github.io").trim();

const PROFILE_TABLE = process.env.DARKPLUS_PROFILE_TABLE || "darkplus_profiles";
const PAYMENT_TABLE = process.env.DARKPLUS_PAYMENT_TABLE || "darkplus_payments";
const QUOTA_RPC = process.env.DARKPLUS_QUOTA_RPC || "darkplus_consume_quota";

// Strict live-mode guard — refuse test keys!
if (KEY_ID.startsWith("rzp_test_")) {
  throw new Error("TEST MODE BLOCKED: DarkPlus AI billing server only allows live Razorpay keys (rzp_live_*).");
}

const LIVE_SUBS_READY = Boolean(
  KEY_ID.startsWith("rzp_live_") && KEY_SECRET && WEBHOOK_SECRET
);
const SUPABASE_AUTH_READY = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const SUPABASE_ADMIN_READY = Boolean(SUPABASE_URL && SUPABASE_SERVICE_KEY);
const AI_LIVE_READY = Boolean(GEMINI_API_KEY || GROQ_API_KEY);

// Lightweight in-memory rate guard (fallback protection)
const ipHits = new Map();
function allowRate(ip, limit = 30, windowMs = 60_000) {
  const now = Date.now();
  const list = (ipHits.get(ip) || []).filter(t => now - t < windowMs);
  if (list.length >= limit) return false;
  list.push(now);
  ipHits.set(ip, list);
  return true;
}

function corsOrigin(req) {
  const origin = req.headers.origin || "";
  if (origin === ALLOWED_ORIGIN) return origin;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
  return ALLOWED_ORIGIN;
}

function json(req, res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": corsOrigin(req),
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Razorpay-Signature",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Vary": "Origin"
  });
  res.end(JSON.stringify(data));
}

function readRawBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", c => {
      total += c.length;
      if (total > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function planIdFor(currency, cycle) {
  const cur = currency === "USD" ? "USD" : "INR";
  const cyc = cycle === "annual" ? "ANNUAL" : "MONTHLY";
  return (process.env[`RAZORPAY_PLAN_ID_${cur}_${cyc}`] || "").trim();
}

async function supabaseGetProfileByEmail(email) {
  if (!SUPABASE_ADMIN_READY || !email) return null;
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${PROFILE_TABLE}?email=eq.${encodeURIComponent(email.toLowerCase())}&select=id,email,role`,
    {
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`
      }
    }
  );
  if (!res.ok) return null;
  const rows = await res.json();
  return rows?.[0] || null;
}

async function supabaseUpdateProfile(email, patch) {
  if (!SUPABASE_ADMIN_READY || !email) return false;
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${PROFILE_TABLE}?email=eq.${encodeURIComponent(email.toLowerCase())}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`
      },
      body: JSON.stringify({ ...patch, updated_at: new Date().toISOString() })
    }
  );
  return res.ok;
}

async function supabaseLogPayment(record) {
  if (!SUPABASE_ADMIN_READY) return false;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${PAYMENT_TABLE}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
      Prefer: "resolution=ignore-duplicates"
    },
    body: JSON.stringify(record)
  });
  return res.ok;
}

async function enforceSupabaseQuota(authHeader) {
  if (!SUPABASE_AUTH_READY) {
    return { checked: false, allowed: true, reason: "supabase_not_configured" };
  }
  const token = (authHeader || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    return { checked: true, allowed: false, status: 401, reason: "not_authenticated" };
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${QUOTA_RPC}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`
    },
    body: "{}"
  });
  if (res.status === 401 || res.status === 403) {
    return { checked: true, allowed: false, status: 401, reason: "invalid_session" };
  }
  if (!res.ok) {
    const errText = await res.text();
    return { checked: true, allowed: false, status: 503, reason: "quota_rpc_error", detail: errText.slice(0, 200) };
  }
  const data = await res.json();
  if (!data?.allowed) {
    return { checked: true, allowed: false, status: 403, reason: data?.reason || "quota_blocked", quota: data };
  }
  return { checked: true, allowed: true, quota: data };
}

const GEMINI_MODELS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];
const GROQ_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

async function generateWithGemini(systemPrompt, userPrompt) {
  let lastErr = null;
  for (const model of GEMINI_MODELS) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\nUSER TASK:\n${userPrompt}` }] }]
        })
      }
    );
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (res.ok && text) return { text: text.trim(), engine: `GEMINI (${model})` };
    lastErr = new Error(data?.error?.message || `Gemini ${model} HTTP ${res.status}`);
    if (res.status === 401 || res.status === 403) break; // bad key — don't loop
  }
  throw lastErr || new Error("Gemini API error");
}

async function generateWithGroq(systemPrompt, userPrompt) {
  let lastErr = null;
  for (const model of GROQ_MODELS) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ]
      })
    });
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (res.ok && text) return { text: text.trim(), engine: `GROQ (${model})` };
    lastErr = new Error(data?.error?.message || `Groq ${model} HTTP ${res.status}`);
    if (res.status === 401 || res.status === 403) break;
  }
  throw lastErr || new Error("Groq API error");
}

const server = http.createServer(async (req, res) => {
  const path = (req.url || "/").split("?")[0];
  const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").toString().split(",")[0].trim();

  if (req.method === "OPTIONS") return json(req, res, 204, {});

  if (req.method === "GET" && (path === "/api/health" || path === "/api/config-status")) {
    return json(req, res, 200, {
      ok: true,
      app: "DarkPlus AI Backend",
      requestedMode: "live",
      testMode: false,
      mode: LIVE_SUBS_READY ? "live_subscriptions" : "live_direct_fallback",
      capabilities: {
        supabaseAuthReady: SUPABASE_AUTH_READY,
        supabaseAdminReady: SUPABASE_ADMIN_READY,
        geminiReady: Boolean(GEMINI_API_KEY),
        groqReady: Boolean(GROQ_API_KEY),
        aiLiveReady: AI_LIVE_READY,
        liveSubsReady: LIVE_SUBS_READY
      },
      directFallback: {
        upiId: "takkar.puneet123-2@okicici",
        razorpayMeUrl: "https://razorpay.me/@puneet6573"
      }
    });
  }

  if (req.method === "POST" && path === "/api/ai/generate") {
    if (!allowRate(ip, 30, 60_000)) {
      return json(req, res, 429, { error: "Too many requests. Please wait a minute." });
    }
    if (!AI_LIVE_READY) {
      return json(req, res, 503, {
        error: "Server AI keys (GEMINI_API_KEY or GROQ_API_KEY) are not configured yet.",
        fallback: "template"
      });
    }
    try {
      const body = JSON.parse((await readRawBody(req)) || "{}");
      const userPrompt = String(body.prompt || "").trim().slice(0, 4000);
      const systemPrompt = String(
        body.systemPrompt ||
        "You are DarkPlus AI, a crisp, practical assistant for creators, marketers and founders. Reply in the user's language."
      ).trim().slice(0, 1500);

      if (!userPrompt) {
        return json(req, res, 400, { error: "Prompt is required." });
      }

      // Server-side Owner / 7-day / 5-per-day quota check
      const quotaRes = await enforceSupabaseQuota(req.headers.authorization || "");
      if (!quotaRes.allowed) {
        return json(req, res, quotaRes.status || 403, {
          error: quotaRes.reason === "not_authenticated"
            ? "Please sign in first to use live server AI."
            : quotaRes.reason === "trial_expired"
              ? "Your 7-day free trial has ended. Upgrade to Pro to continue."
              : quotaRes.reason === "daily_limit_reached"
                ? "Daily trial limit reached (5/5 today). Upgrade to Pro for unlimited runs."
                : "Quota check failed.",
          reason: quotaRes.reason,
          quota: quotaRes.quota || null
        });
      }

      let result = null;
      let lastErr = null;
      const providers = body.preferredProvider === "groq"
        ? [["groq", GROQ_API_KEY, generateWithGroq], ["gemini", GEMINI_API_KEY, generateWithGemini]]
        : [["gemini", GEMINI_API_KEY, generateWithGemini], ["groq", GROQ_API_KEY, generateWithGroq]];

      for (const [, key, fn] of providers) {
        if (!key) continue;
        try {
          result = await fn(systemPrompt, userPrompt);
          break;
        } catch (err) {
          lastErr = err;
        }
      }

      if (!result) {
        return json(req, res, 502, { error: lastErr?.message || "All configured AI providers failed." });
      }

      return json(req, res, 200, {
        text: result.text,
        engine: result.engine,
        quota: quotaRes.quota || null
      });
    } catch (err) {
      return json(req, res, 500, { error: err.message });
    }
  }

  if (req.method === "POST" && path === "/api/create-subscription") {
    if (!LIVE_SUBS_READY) {
      return json(req, res, 503, {
        error: "Live Razorpay Subscriptions keys not configured yet. Use direct UPI or razorpay.me/@puneet6573.",
        fallbackUrl: "https://razorpay.me/@puneet6573"
      });
    }
    try {
      const body = JSON.parse((await readRawBody(req)) || "{}");
      if (!body.noRefundAccepted) {
        return json(req, res, 400, { error: "Advance payment & no-refund consent is required." });
      }
      const email = String(body.email || "").trim().toLowerCase();
      if (!email || !email.includes("@")) {
        return json(req, res, 400, { error: "Valid account email is required for subscription activation." });
      }
      const cycle = body.cycle === "annual" ? "annual" : "monthly";
      const currency = body.currency === "USD" ? "USD" : "INR";
      const planId = planIdFor(currency, cycle);
      if (!planId) return json(req, res, 400, { error: `Razorpay plan ID not configured for ${currency} ${cycle}.` });

      const auth = Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64");
      const r = await fetch("https://api.razorpay.com/v1/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
        body: JSON.stringify({
          plan_id: planId,
          total_count: cycle === "annual" ? 5 : 60,
          customer_notify: 1,
          notes: { email, cycle, currency, noRefundAccepted: "true", app: "DarkPlus AI" }
        })
      });
      const data = await r.json();
      if (!r.ok) return json(req, res, r.status, { error: data?.error?.description || "Razorpay error" });
      return json(req, res, 200, { subscriptionId: data.id, shortUrl: data.short_url, status: data.status });
    } catch (err) {
      return json(req, res, 500, { error: err.message });
    }
  }

  if (req.method === "POST" && path === "/api/webhook/razorpay") {
    const raw = await readRawBody(req, 512 * 1024);
    const sig = req.headers["x-razorpay-signature"] || "";
    if (!verifyRazorpayWebhookSignature(raw, String(sig), WEBHOOK_SECRET)) {
      return json(req, res, 401, { error: "Invalid webhook signature" });
    }
    const evt = JSON.parse(raw || "{}");
    const sub = evt?.payload?.subscription?.entity;
    const pay = evt?.payload?.payment?.entity;
    const email = (sub?.notes?.email || pay?.email || "").trim().toLowerCase();
    const cycle = sub?.notes?.cycle || "monthly";

    if (evt.event === "subscription.activated" || evt.event === "subscription.charged") {
      await supabaseUpdateProfile(email, {
        role: "pro",
        subscription_id: sub?.id || null,
        subscription_status: "active",
        plan_cycle: cycle
      });
      const profile = await supabaseGetProfileByEmail(email);
      await supabaseLogPayment({
        user_id: profile?.id || null,
        email: email || null,
        provider: "razorpay_subscriptions",
        reference_id: pay?.id || `${sub?.id || "sub"}_${evt.event}_${evt.created_at || Date.now()}`,
        subscription_id: sub?.id || null,
        event_type: evt.event,
        amount: pay?.amount ? Number(pay.amount) / 100 : 0,
        currency: pay?.currency || sub?.notes?.currency || "INR",
        status: evt.event === "subscription.charged" ? "captured" : "active",
        no_refund_accepted: true
      });
    } else if (evt.event === "subscription.halted" || evt.event === "subscription.cancelled") {
      await supabaseUpdateProfile(email, {
        role: "trial",
        subscription_status: evt.event.split(".")[1]
      });
    }
    return json(req, res, 200, { received: true, event: evt.event });
  }

  return json(req, res, 404, { error: "Not found" });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(
    `DarkPlus AI backend running on http://0.0.0.0:${PORT} ` +
    `(supabase=${SUPABASE_AUTH_READY}, ai=${AI_LIVE_READY}, liveSubs=${LIVE_SUBS_READY})`
  );
});
