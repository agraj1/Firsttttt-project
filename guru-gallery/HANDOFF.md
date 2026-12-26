# Sketchy Guru — project handoff

## What this is

A custom artist portfolio/gallery website for Sketchy Guru, featuring seven original paintings. It is a visual portfolio with enquiry/social links; it is not a functioning online store or checkout.

## Design and content

- Full-page blue-to-pale gradient inspired by the supplied “Evening Night.jpg”.
- Large, bold two-line SKETCHY GURU wordmark in the hero, with “HANG ONTO / A FEELING.” and “Hand-painted. Hard to forget.”
- Painting index with seven works, category filters, full-screen painting detail views, and the animated painting display.
- Guru biography page at `about.html` and contact/social links.
- Instagram: https://www.instagram.com/sketchy_guru/
- LinkedIn: https://www.linkedin.com/in/gururaj-sagar-0b876237/
- WhatsApp: +91 7057198673 (confirmed public business contact).
- All seven paintings are priced at ₹6,000. `gallery.js` sets each work to 6000; `styles.css` was updated so the listing price is visible.

## Run the local preview on macOS

The old `127.0.0.1:3000` preview belonged to the Windows laptop. It does not run on the Mac automatically.

1. Install Node.js if it is not already installed.
2. Open Terminal and go into the copied `guru-gallery` folder. For example:

   ```sh
   cd ~/Downloads/guru-gallery
   ```

   Change that path to wherever the folder was copied.

3. Start the preview server:

   ```sh
   node local-preview.mjs
   ```

4. Open http://127.0.0.1:3000/ in a browser.
5. Keep Terminal open while viewing the preview. Press Control-C in Terminal to stop it.

The folder should include `index.html`, `about.html`, `gallery.js`, `styles.css`, `local-preview.mjs`, and the `public` folder containing artwork/media. Copy the whole folder so the images and animation assets travel with it.

## Hosting status

The working project is local. The existing Vercel URL `https://guru-gallery.vercel.app/` was returning a 500 error, and an earlier Netlify drop was temporary/expired. The latest local fixes (including visible ₹6,000 prices) have not been successfully published to a permanent production deployment yet. Hosting can be revisited from the Mac after the local preview works.

## Where to continue

Open `HANDOFF.md` and the project folder. If continuing in ChatGPT on the Mac, paste this handoff note and mention that the complete `guru-gallery` folder has been copied over.
