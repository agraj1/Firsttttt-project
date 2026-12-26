# Guru — local art gallery

A self-contained, dependency-free local preview of Guru's original art shop. It uses the supplied paintings, Flow Mesh background, and gallery animation. Product data, bag, demo orders, and the local artist desk are stored in the browser's `localStorage`.

## Project structure

```text
guru-gallery/
├── index.html          # Page sections, dialogs, and shop interface
├── styles.css          # Responsive styling and reduced-motion fallback
├── gallery.js              # Artwork data, filters, bag, mock checkout, local admin
├── local-preview.mjs          # Tiny Node.js server for the local preview
├── sitemap.xml         # Local preview sitemap
├── robots.txt
└── public/
    ├── artworks/       # The seven supplied painting photographs
    ├── media/          # Flow Mesh background and compressed gallery video
    └── video-frame.jpg # Poster shown before the gallery video plays
```

## Run locally

1. Install Node.js (LTS) if it is not already installed.
2. Open a terminal in this folder.
3. Run `node local-preview.mjs`.
4. Visit [http://localhost:3000](http://localhost:3000).

This version intentionally has no package dependencies, so no `npm install` is needed. Stop the preview with Ctrl+C.

## Preview features

- Responsive editorial home page, animated gallery hero, artwork collection, filtering, sorting, artwork detail and image zoom.
- Shopping bag, shipping estimate, address form and simulated checkout. No real payment is collected. Successful demo checkout marks the one-off work sold and previews notification objects in the browser console.
- Artist desk: click **Artist login**, enter demo PIN `2468`, toggle availability, upload works and review mock orders.

## Replace before real use

Descriptions were written from the supplied photographs. Listed prices, sizes, medium, year, shipping estimate, contact details and policies are preview values and need Guru's confirmation. Replace the generic bio with his real story, and add his photo, studio/process photos, testimonials, location and social links. Change the demo PIN and implement real admin authentication before exposing any admin surface publicly. The current local-only checkout intentionally cannot charge cards or send emails.

The lightweight Node server is suitable for local preview. Before launch, move inventory, orders and uploaded media into a database/storage service, add real admin authentication, connect a payment provider and email service, add proper shipping/returns/privacy/terms, then deploy.
## Open directly in Chrome

You can open `index.html` from this folder without starting the Node server. The page uses local `public/` paths so the paintings and film load from disk. Double-click `index.html` or drag it into Chrome.

