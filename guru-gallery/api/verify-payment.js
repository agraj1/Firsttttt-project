const { json, requireConfig, originAllowed, supabase, razorpay, signatureMatches, safeError } = require("../lib/commerce");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed." });
  try {
    requireConfig();
    if (!originAllowed(req)) return json(res, 403, { error: "This request could not be verified." });
    const body = req.body || {};
    const orderId = body.razorpay_order_id;
    const paymentId = body.razorpay_payment_id;
    const signature = body.razorpay_signature;
    if (typeof orderId !== "string" || typeof paymentId !== "string" ||
        !signatureMatches(orderId + "|" + paymentId, signature, process.env.RAZORPAY_KEY_SECRET)) {
      return json(res, 400, { error: "Payment verification failed. Do not retry until you have checked your payment status." });
    }

    const rows = await supabase("checkout_orders?select=id,amount_paise,status,razorpay_order_id&razorpay_order_id=eq." + encodeURIComponent(orderId));
    const localOrder = rows && rows[0];
    if (!localOrder) return json(res, 404, { error: "The order could not be found." });

    const payment = await razorpay("payments/" + encodeURIComponent(paymentId));
    if (payment.order_id !== orderId || payment.amount !== localOrder.amount_paise || payment.currency !== "INR") {
      return json(res, 400, { error: "Payment details did not match this order." });
    }
    if (payment.status !== "captured") {
      return json(res, 202, { status: "pending", message: "Payment is still processing. Check your payment confirmation before trying again." });
    }

    const result = await supabase("rpc/finalize_checkout_order", {
      method: "POST",
      body: {
        p_razorpay_order_id: orderId,
        p_payment_id: paymentId,
        p_amount_paise: payment.amount,
        p_currency: payment.currency
      }
    });
    const finalState = Array.isArray(result) ? result[0] : result;
    if (finalState && finalState.result === "needs_refund") {
      return json(res, 202, { status: "review", message: "Payment was received, but the artist must confirm availability. Please contact the artist before trying again." });
    }
    return json(res, 200, { status: "paid", orderId: localOrder.id });
  } catch (error) {
    return safeError(res, error);
  }
};
