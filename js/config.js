/*
 * Honeytreat Digital Solutions — website settings.
 * This is the only file you need to edit to connect the form, prices and WhatsApp.
 * Everything here is public (anyone can read it in the browser), so never put
 * passwords, API keys or CRM tokens in this file.
 */
window.HDS_CONFIG = {
  /* ---- "Start a project" form (contact.html) ----
   * URL that receives the form as JSON (POST). Examples:
   *   'https://formspree.io/f/your-form-id'      (email, no server needed)
   *   'https://api.honeytreatdigital.com/leads'  (your own backend)
   *   a webhook URL from your CRM that creates a lead
   * Leave empty to open the visitor's email app, addressed to formEmail. */
  formEndpoint: 'https://formspree.io/f/xzegzyon',
  formEmail: 'contact@honeytreatdigital.com',

  /* ---- Live prices (pricing.html) ----
   * URL that returns current prices as JSON. Point this at your CRM's price
   * feed, or at a small server-side proxy that reads the CRM with its secret key.
   * Expected shape (see prices.sample.json):
   *   { "qwikcare.starter": 25000,
   *     "qwikcare.business": { "price": 60000, "unit": "/ month" }, ... }
   * Keys: qwikcare | surdrive | myhoneytreat | aremu  +  .starter | .business
   * Leave empty to show "Ask for a quote" on every plan. */
  /* If you set this, also add its address to connect-src in the _headers file. */
  pricesEndpoint: '',

  /* Optional: turn your CRM's own response into the shape above, e.g.
   * mapPrices: function (data) { var out = {}; data.items.forEach(function (i) { out[i.sku] = i.amount; }); return out; } */
  mapPrices: null,

  currency: 'NGN',
  locale: 'en-NG',

  /* ---- WhatsApp ----
   * WhatsApp Business number in international format, digits only, e.g. '2348012345678'.
   * Leave empty and every "Chat on WhatsApp" button goes to the contact page. */
  whatsappNumber: '',
  whatsappMessage: 'Hello Honeytreat Digital, I would like to talk about a project.'
};
