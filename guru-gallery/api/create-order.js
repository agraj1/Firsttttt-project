const { json, requireConfig, originAllowed, validBuyer, validItemIds, supabase, razorpay, safeError } = require("../lib/commerce");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed." });
  try {
    requireConfig();
    if (!originAllowed(req)) return json(res, 403, { error: "This request could not be verified." });
    const body = req.body || {};
    if (!validBuyer(body.buyer) || !validItemIds(body.itemIds) || body.acceptedTestNotice !== true) {
      return json(res, 400, { error: "Enter valid contact and delivery details and acknowledge the test-only notice." });
    }

    const reserved = await supabase("rpc/start_checkout_order", {
      method: "POST",
      body: { p_buyer: body.buyer, p_work_ids: body.itemIds }
    });
    const order = Array.isArray(reserved) ? reserved[0] : reserved;
    if (!order || !order.order_id || !order.amount_paise) throw new Error("Could not reserve the selected paintings.");

    try {
      const paymentOrder = await razorpay("orders", {
        method: "POST",
        body: {
          amount: order.amount_paise,
          currency: "INR",
          receipt: order.order_id,
          notes: { portfolio_order_id: order.order_id }
        }
      });
      await supabase("checkout_orders?id=eq." + encodeURIComponent(order.order_id), {
        method: "PATCH",
        body: { razorpay_order_id: paymentOrder.id }
      });
      return json(res, 200, {
        keyId: process.env.RAZORPAY_KEY_ID,
        orderId: paymentOrder.id,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        localOrderId: order.order_id,
        shippingPaise: 65000
      });
    } catch (error) {
      await supabase("rpc/cancel_checkout_order", {
        method: "POST",
        body: { p_order_id: order.order_id }
      }).catch(() => {});
      throw error;
    }
  } catch (error) {
    return safeError(res, error);
  }
};
