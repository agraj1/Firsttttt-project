# Sketchy Guru — Artist Portfolio

A custom portfolio website presenting seven original paintings by Sketchy Guru. The project combines an editorial gallery, animated painting display, artist biography, and direct enquiry links in a responsive website.

## Project overview

The site is built with semantic HTML, CSS, and vanilla JavaScript. Artwork photography, backgrounds, and the gallery video are kept in the public assets folder and loaded by relative paths. The gallery interface supports category filtering, price and availability filtering, sorting, and detailed painting views with image zoom.

## Features

- Responsive portfolio layout for mobile and desktop
- Seven paintings with artwork details and a displayed price of ₹6,000 each
- Category filters for Land & Sea, Figures, and Places
- Price and availability filters, plus sorting controls
- Full-screen painting details and image zoom
- Looping video display featuring the collection
- Separate About page for the artist’s practice
- WhatsApp, Instagram, and LinkedIn links
- Server-side checkout integration scaffold for Razorpay Test Mode
- Supabase inventory and order storage design for one-of-a-kind works

## Project structure

guru-gallery/
- index.html — portfolio home page and painting gallery
- about.html — artist biography page
- styles.css — visual design, responsive layout, and animation
- gallery.js — painting data, gallery behavior, and checkout interface
- api/ — Vercel serverless endpoints for inventory, order creation, payment verification, and webhooks
- lib/commerce.js — server-only payment and database helpers
- supabase/migrations/ — database tables, painting inventory, reservations, and order functions
- public/artworks/ — photographs of the paintings
- public/media/ — gallery video and background images
- vercel.json — Vercel static output configuration
- .env.example — names of server environment settings (placeholder values only)
- PAYMENTS_LAUNCH.md — test setup and launch readiness checklist

## Technology

- HTML, CSS, and vanilla JavaScript for the website
- Vercel Functions for server-side checkout endpoints
- Supabase Postgres for stock status and order records
- Razorpay Standard Checkout for payment processing

## Payment integration status

The checkout integration is prepared for Razorpay Test Mode and remains disabled by default. It creates orders on the server, validates payment signatures, reserves each painting during checkout, and updates availability after a captured payment is confirmed. It is not configured to accept real payments.

The server sets painting prices at ₹6,000 each. Checkout currently adds a draft ₹650 India shipping estimate per order; confirm the actual shipping charge before offering purchases. Buyer name, email, phone number, and delivery address entered during test checkout are stored in the configured Supabase project. Use sample details only during testing.

Razorpay account setup and KYC must be handled by an eligible adult. Before accepting real orders, confirm the seller and support information, shipping and delivery terms, cancellation and refund policy, privacy notice, and applicable business requirements. See PAYMENTS_LAUNCH.md for the steps and open launch decisions.

## Hosting

Vercel is required for the checkout API endpoints in the api folder. A static host such as GitHub Pages can display the portfolio pages, but it cannot run these server-side payment functions. Keep payment credentials in Vercel’s server-side environment settings; never commit secrets or expose them in browser code.

## Artwork

The portfolio includes The Red Pagoda, A Street in Old Town, Blue, Below, After the Rain, Where the Light Falls, A Blue Coast, and Red Sails, Quiet Sea. Artwork data and displayed prices are defined in gallery.js.

## Contact and social links

- Instagram: https://www.instagram.com/sketchy_guru/
- LinkedIn: https://www.linkedin.com/in/gururaj-sagar-0b876237/
- WhatsApp: https://wa.me/917057198673

## Credits and usage

Designed and developed for the Sketchy Guru artist portfolio. The paintings and artwork images are by Guru. Add a license only if reuse rights have been confirmed for every included code, image, and media asset.
