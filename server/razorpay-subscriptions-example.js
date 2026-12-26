/**
 * DarkPlus AI — Optional Razorpay Auto-Renewal Backend Blueprint
 *
 * When you are ready for TRUE automatic recurring billing (UPI AutoPay / Card Subscriptions),
 * deploy this on Render Free with these environment variables (NEVER commit secrets!):
 *   RAZORPAY_KEY_ID=rzp_live_...
 *   RAZORPAY_KEY_SECRET=...
 *   RAZORPAY_WEBHOOK_SECRET=...
 *   RAZORPAY_PLAN_ID_INR_MONTHLY=plan_...
 *   RAZORPAY_PLAN_ID_INR_ANNUAL=plan_...
 *   SUPABASE_URL=https://YOUR_PROJECT.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY=...
 *
 * Then set autoRenewBackendReady: true in config.js.
 */
import crypto from "node:crypto";

export function verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret) {
  if (!rawBody || !signature || !webhookSecret) return false;
  const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signature, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export const AUTO_RENEW_EVENTS = [
  "subscription.authenticated",
  "subscription.activated",
  "subscription.charged", // Advance auto-renewal succeeded -> keep role = 'pro'
  "subscription.halted",    // Renewal failed -> downgrade to expired/trial
  "subscription.cancelled"  // Stop future renewal; keep active until period end
];
