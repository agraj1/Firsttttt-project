const { json, requireInventoryConfig, checkoutReady, supabase, safeError } = require("../lib/commerce");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") return json(res, 405, { error: "Method not allowed." });
  try {
    requireInventoryConfig();
    const rows = await supabase("artworks?select=id,is_sold");
    const availability = Object.fromEntries(rows.map((row) => [row.id, !row.is_sold]));
    return json(res, 200, { availability, purchasingEnabled: checkoutReady() });
  } catch (error) {
    return safeError(res, error);
  }
};
