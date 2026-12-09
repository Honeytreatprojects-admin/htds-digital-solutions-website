# Honeytreat Digital Solutions — website

The HDS website: nine pages of static HTML, CSS and JavaScript, with no frameworks and no build step.
You can upload it as-is to any web host: cPanel, GitHub Pages, Netlify, Vercel or Cloudflare Pages.

## What's inside

```
index.html          Home
qwikcare.html       QwikCare product page
surdrive.html       SurDrive product page
myhoneytreat.html   MyHoneytreat product page
aremu.html          Àrẹ̀mú (LMS) product page
services.html       Services
about.html          About us (Company)
contact.html        Contact / Start a project form
pricing.html        Pricing (prices load from the CRM)
404.html            "Page not found" page
css/site.css        All styles and animations (edit this, then run tools/minify.py)
css/site.min.css    Minified copy the pages load (made by tools/minify.py)
css/fonts.css       Inter and Montserrat, hosted in assets/fonts/
js/config.js        ← The only file you need to edit (form, prices, WhatsApp)
js/site.js          Menus, tabs, FAQs, counters, form and price loading (edit this, then run tools/minify.py)
js/site.min.js      Minified copy the pages load (made by tools/minify.py)
tools/minify.py     Makes the .min files: python3 tools/minify.py
_headers            Netlify security headers (content security policy and others)
assets/logo.svg     HDS logo (also used as the favicon)
prices.sample.json  Example of the price feed format
robots.txt
sitemap.xml
privacy.html, terms.html
```

## Put it online

**cPanel:** open File Manager and go to `public_html`. Upload the zip, extract it there, and make sure
`index.html` sits directly inside `public_html` (not in a sub-folder).

**GitHub Pages:** push these files to the root of a repository, then go to Settings → Pages →
Deploy from branch → `main` / root. Add your custom domain on the same screen.

**Netlify / Vercel / Cloudflare Pages:** drag the folder into the dashboard, or connect the repository.
There is no build command, and the output directory is the root.

## Connect the three live pieces (`js/config.js`)

### 1. The "Start a project" form
Set `formEndpoint` to any URL that accepts a JSON `POST`:

- **Email, no server needed:** create a form on Formspree (or Getform or Basin) and paste its URL.
- **Your own backend / CRM webhook:** the form sends
  `{ name, company, email, phone, msg, consent, interests: [...], page, submittedAt }`.

If `formEndpoint` is empty, the form opens the visitor's email app with the request filled in,
addressed to `formEmail`.

### 2. Live prices from the CRM
Set `pricesEndpoint` to a URL that returns JSON in this shape (see `prices.sample.json`).
Also add that address to `connect-src` in `_headers`, or the browser will block it:

```json
{ "qwikcare.starter": 25000, "qwikcare.business": { "price": 60000, "unit": "/ month" } }
```

The keys are `qwikcare`, `surdrive`, `myhoneytreat` or `aremu`, plus `.starter`, `.business` or `.enterprise`.
Every price element on `pricing.html` carries a `data-crm-price="…"` attribute with its key.

- If your CRM returns a different shape, write a small `mapPrices(data)` function in `config.js`
  that converts it.
- **Never put a CRM API key in `config.js`.** Anything in that file is public. Most CRMs need a key,
  so put a tiny server-side proxy (a cPanel PHP script, a Cloudflare Worker or a serverless function)
  between the website and the CRM. The proxy reads the prices with the secret key and returns the
  JSON above. Cache it for a few minutes so the CRM isn't called on every page view.
- The "Prices synced from CRM" badge only appears once the prices have loaded. Until the feed is set,
  plans show "Ask for a quote".
- You can link straight to one product's plans: `pricing.html#surdrive`.

### 3. WhatsApp
Set `whatsappNumber` (international format, digits only, e.g. `2348012345678`) and every
"Chat on WhatsApp" button opens a chat. If it's empty, those buttons go to the contact page.

## Content still to fill in

| Where | What |
|---|---|
| Footer (all pages) | Magodo office address: `9A Bankole Street, Magodo Phase 1 (Isheri)` |
| about.html → Leadership | Three `[Name]` / `[Role]` cards (MD is filled in) |
| aremu.html → FAQ | Meaning of the name Àrẹ̀mú |
| Footer → Follow, Privacy policy, Terms, Cookie settings | Real links (they currently point to `#top`) |
| Product pages, Pricing | Confirm the feature lists and plan contents with each product team |

Text can be edited directly in the `.html` files. The menu and footer are repeated on every page,
so if you change them, change all nine pages (search and replace works well).

## Notes

- Fonts: Montserrat (headings) and Inter (body), hosted on the site itself (`css/fonts.css`, `assets/fonts/`), so no request goes to Google.
- After editing `css/site.css` or `js/site.js`, run `python3 tools/minify.py` and commit the `.min` files too, or the change will not show.
- Security headers live in `_headers`. Any new outside service (analytics, price feed) must be added to the content security policy there.
- Animations switch off automatically for visitors who set "reduce motion" on their device.
- Scroll-reveal effects use CSS scroll timelines. In browsers without them (currently Safari and
  Firefox), sections simply appear normally.
- Accessibility: there's a skip link, keyboard-friendly menus, tabs (arrow keys) and FAQs,
  labelled form fields and visible focus outlines.
