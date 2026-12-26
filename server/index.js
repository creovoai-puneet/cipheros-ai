/**
 * DarkPlus AI — Zero-Dependency Live Razorpay Subscriptions Server (Test Mode STRICTLY OFF)
 *
 * Deploy on Render Free with env vars (NEVER commit keys!):
 *   RAZORPAY_KEY_ID=rzp_live_...
 *   RAZORPAY_KEY_SECRET=...
 *   RAZORPAY_WEBHOOK_SECRET=...
 *   RAZORPAY_PLAN_ID_INR_MONTHLY=plan_...
 *   RAZORPAY_PLAN_ID_INR_ANNUAL=plan_...
 *   RAZORPAY_PLAN_ID_USD_MONTHLY=plan_...
 *   RAZORPAY_PLAN_ID_USD_ANNUAL=plan_...
 *   SUPABASE_URL=https://YOUR_PROJECT.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY=...
 *   ALLOWED_ORIGIN=https://creovoai-puneet.github.io
 */
import http from "node:http";
import { verifyRazorpayWebhookSignature } from "./razorpay-subscriptions-example.js";

const PORT = Number(process.env.PORT || 10000);
const KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "";
const SUPABASE_URL = process.env.SUPABASE_URL || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://creovoai-puneet.github.io";

// Strict live-mode guard — refuse test keys!
if (KEY_ID.startsWith("rzp_test_")) {
  throw new Error("TEST MODE BLOCKED: DarkPlus AI billing server only allows live Razorpay keys (rzp_live_*).");
}

const LIVE_SUBS_READY = Boolean(
  KEY_ID.startsWith("rzp_live_") && KEY_SECRET && WEBHOOK_SECRET
);

function json(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Headers": "Content-Type, X-Razorpay-Signature",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
  });
  res.end(JSON.stringify(data));
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", c => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function planIdFor(currency, cycle) {
  const cur = currency === "USD" ? "USD" : "INR";
  const cyc = cycle === "annual" ? "ANNUAL" : "MONTHLY";
  return process.env[`RAZORPAY_PLAN_ID_${cur}_${cyc}`] || "";
}

async function supabaseUpdateProfile(email, patch) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !email) return;
  await fetch(`${SUPABASE_URL}/rest/v1/profiles?email=eq.${encodeURIComponent(email.toLowerCase())}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`
    },
    body: JSON.stringify(patch)
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return json(res, 204, {});

  if (req.method === "GET" && req.url === "/api/health") {
    return json(res, 200, {
      ok: true,
      app: "DarkPlus AI Billing Server",
      requestedMode: "live",
      testMode: false,
      mode: LIVE_SUBS_READY ? "live_subscriptions" : "live_direct_fallback",
      directFallback: {
        upiId: "takkar.puneet123-2@okicici",
        razorpayMeUrl: "https://razorpay.me/@puneet6573"
      }
    });
  }

  if (req.method === "POST" && req.url === "/api/create-subscription") {
    if (!LIVE_SUBS_READY) {
      return json(res, 503, {
        error: "Live Razorpay Subscriptions keys not configured yet. Use direct UPI or razorpay.me/@puneet6573.",
        fallbackUrl: "https://razorpay.me/@puneet6573"
      });
    }
    try {
      const body = JSON.parse(await readRawBody(req) || "{}");
      if (!body.noRefundAccepted) {
        return json(res, 400, { error: "Advance payment & no-refund consent is required." });
      }
      const planId = planIdFor(body.currency, body.cycle);
      if (!planId) return json(res, 400, { error: "Razorpay plan ID not configured for this tier." });

      const auth = Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64");
      const r = await fetch("https://api.razorpay.com/v1/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
        body: JSON.stringify({
          plan_id: planId,
          total_count: body.cycle === "annual" ? 5 : 60,
          customer_notify: 1,
          notes: { email: body.email || "", noRefundAccepted: "true", app: "DarkPlus AI" }
        })
      });
      const data = await r.json();
      if (!r.ok) return json(res, r.status, { error: data?.error?.description || "Razorpay error" });
      return json(res, 200, { subscriptionId: data.id, shortUrl: data.short_url, status: data.status });
    } catch (err) {
      return json(res, 500, { error: err.message });
    }
  }

  if (req.method === "POST" && req.url === "/api/webhook/razorpay") {
    const raw = await readRawBody(req);
    const sig = req.headers["x-razorpay-signature"] || "";
    if (!verifyRazorpayWebhookSignature(raw, String(sig), WEBHOOK_SECRET)) {
      return json(res, 401, { error: "Invalid webhook signature" });
    }
    const evt = JSON.parse(raw || "{}");
    const sub = evt?.payload?.subscription?.entity;
    const email = sub?.notes?.email || "";
    if (evt.event === "subscription.activated" || evt.event === "subscription.charged") {
      await supabaseUpdateProfile(email, { role: "pro", subscription_id: sub.id, subscription_status: "active" });
    } else if (evt.event === "subscription.halted" || evt.event === "subscription.cancelled") {
      await supabaseUpdateProfile(email, { role: "trial", subscription_status: evt.event.split(".")[1] });
    }
    return json(res, 200, { received: true, event: evt.event });
  }

  return json(res, 404, { error: "Not found" });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`DarkPlus AI billing server running on http://0.0.0.0:${PORT} (liveSubs=${LIVE_SUBS_READY})`);
});
