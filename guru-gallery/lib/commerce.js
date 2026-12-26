const crypto = require("node:crypto");

function json(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function requireInventoryConfig() {
  const missing = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"].filter((name) => !process.env[name]);
  if (missing.length) throw Object.assign(new Error("Inventory is not configured yet."), { status: 503 });
}

function checkoutReady() {
  return process.env.ENABLE_CHECKOUT === "true" &&
    process.env.PAYMENTS_MODE === "test" &&
    Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_ID.startsWith("rzp_test_")) &&
    Boolean(process.env.RAZORPAY_KEY_SECRET) &&
    Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function requireConfig() {
  requireInventoryConfig();
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw Object.assign(new Error("Payment service is not configured."), { status: 503 });
  }
  if (process.env.PAYMENTS_MODE !== "test" || !process.env.RAZORPAY_KEY_ID.startsWith("rzp_test_")) {
    throw Object.assign(new Error("Only Razorpay test credentials are enabled in this build."), { status: 503 });
  }
  if (process.env.ENABLE_CHECKOUT !== "true") {
    throw Object.assign(new Error("Checkout is currently disabled."), { status: 503 });
  }
}

function requireWebhookConfig() {
  requireConfig();
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) throw Object.assign(new Error("Webhook is not configured."), { status: 503 });
}

function originAllowed(req) {
  const origin = req.headers.origin;
  const configured = process.env.PUBLIC_SITE_URL;
  if (!origin || !configured) return false;
  try {
    const requestOrigin = new URL(origin).origin;
    if (requestOrigin === new URL(configured).origin) return true;
    return Boolean(process.env.VERCEL_URL && requestOrigin === "https://" + process.env.VERCEL_URL);
  } catch {
    return false;
  }
}

function validBuyer(buyer) {
  if (!buyer || typeof buyer !== "object") return false;
  const fields = ["name", "email", "phone", "addressLine1", "city", "state", "pincode"];
  for (const key of fields) {
    if (typeof buyer[key] !== "string" || !buyer[key].trim() || buyer[key].trim().length > 180) return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer.email.trim())) return false;
  if (!/^[6-9][0-9]{9}$/.test(buyer.phone.replace(/\D/g, ""))) return false;
  if (!/^[0-9]{6}$/.test(buyer.pincode.trim())) return false;
  if (buyer.addressLine2 && (typeof buyer.addressLine2 !== "string" || buyer.addressLine2.length > 180)) return false;
  return true;
}

function validItemIds(ids) {
  const allowed = new Set(["red-pagoda", "old-town", "blue-below", "after-the-rain", "golden-hour", "blue-coast", "red-sails"]);
  return Array.isArray(ids) && ids.length > 0 && ids.length <= 7 &&
    ids.every((id) => typeof id === "string" && allowed.has(id)) &&
    new Set(ids).size === ids.length;
}

async function supabase(path, options = {}) {
  const base = process.env.SUPABASE_URL.replace(/\/$/, "");
  const response = await fetch(base + "/rest/v1/" + path, {
    method: options.method || "GET",
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: "Bearer " + process.env.SUPABASE_SERVICE_ROLE_KEY,
      "Content-Type": "application/json",
      Prefer: options.prefer || "return=representation"
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = null; }
  if (!response.ok) {
    const error = new Error("Order storage request failed.");
    error.status = response.status;
    error.code = data && data.code;
    throw error;
  }
  return data;
}

async function razorpay(path, options = {}) {
  const auth = Buffer.from(process.env.RAZORPAY_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET).toString("base64");
  const response = await fetch("https://api.razorpay.com/v1/" + path, {
    method: options.method || "GET",
    headers: {
      Authorization: "Basic " + auth,
      "Content-Type": "application/json"
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error("Payment provider request failed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

function signatureMatches(message, signature, secret) {
  if (typeof signature !== "string" || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = crypto.createHmac("sha256", secret).update(message).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && crypto.timingSafeEqual(expected, received);
}

async function rawBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === "string") return Buffer.from(req.body);
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks);
}

function safeError(res, error) {
  const status = error.code === "P0001" ? 409 :
    error.status && error.status >= 400 && error.status < 600 ? error.status : 500;
  const message = status === 409 ? "One or more paintings are no longer available. Refresh the gallery and try again." :
    status === 503 ? error.message : "The request could not be completed. Please try again or contact the artist.";
  return json(res, status, { error: message });
}

module.exports = { json, requireInventoryConfig, checkoutReady, requireConfig, requireWebhookConfig, originAllowed, validBuyer, validItemIds, supabase, razorpay, signatureMatches, rawBody, safeError };
