const { json, requireWebhookConfig, supabase, signatureMatches, rawBody, safeError } = require("../lib/commerce");

async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed." });
  try {
    requireWebhookConfig();
    const bytes = await rawBody(req);
    const signature = req.headers["x-razorpay-signature"];
    if (!signatureMatches(bytes, signature, process.env.RAZORPAY_WEBHOOK_SECRET)) {
      return json(res, 400, { error: "Invalid webhook signature." });
    }
    const event = JSON.parse(bytes.toString("utf8"));
    if (event.event === "order.paid") {
      const payment = event.payload && event.payload.payment && event.payload.payment.entity;
      if (payment && payment.status === "captured" && payment.captured === true) {
        await supabase("rpc/finalize_checkout_order", {
          method: "POST",
          body: {
            p_razorpay_order_id: payment.order_id,
            p_payment_id: payment.id,
            p_amount_paise: payment.amount,
            p_currency: payment.currency
          }
        });
      }
    }
    return json(res, 200, { received: true });
  } catch (error) {
    return safeError(res, error);
  }
}

handler.config = { api: { bodyParser: false } };
module.exports = handler;
