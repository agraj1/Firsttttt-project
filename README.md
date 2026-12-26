You’re right—I left in a reference to the local preview server. Here’s a more detailed, professional README with all local setup instructions removed:

# Sketchy Guru — Artist Portfolio

A custom portfolio website for Sketchy Guru, designed to present seven original paintings through a responsive gallery and an animated painting display. The site includes an artist biography, artwork details, and contact links.

## About the project

Sketchy Guru is an independent artist portfolio built to make the artwork the focus. Its visual direction uses a warm, editorial style, with a clean index-like layout, bold typography, and a restrained palette. The main page introduces the collection, while a separate About page shares context about the artist’s practice.

The website is built with HTML, CSS, and vanilla JavaScript. It uses no front-end framework or package dependencies. Artwork photographs, backgrounds, and video are included as local assets in the `public` directory.

## Features

- Responsive portfolio layout for desktop and mobile screens
- Seven original paintings, each displayed at ₹6,000
- Artwork categories, price and availability filters, and sorting
- Full-screen painting details with descriptions and image zoom
- Animated video display featuring the paintings
- Separate About page with information about the artist’s practice
- Contact and social links for WhatsApp, Instagram, and LinkedIn
- Static-site structure suitable for deployment to a hosting platform

## Project structure

```text
guru-gallery/
├── index.html          # Main portfolio page and painting gallery
├── about.html          # Artist biography page
├── styles.css          # Visual design, responsive layout, and animation
├── gallery.js          # Artwork data and interactive gallery behavior
├── vercel.json         # Vercel static-site configuration
└── public/
    ├── artworks/       # Photographs of the seven paintings
    └── media/          # Gallery video and background images
```

## How it works

The painting information—including titles, descriptions, image filenames, and prices—is defined in `gallery.js`. The page uses JavaScript to display the artwork cards and handle category filters, sorting, detail views, and other interactions.

The HTML files provide the page structure, while `styles.css` controls the visual presentation and responsive behavior. Images and video are loaded from the `public` directory using relative file paths.

## Demo interactions

The bag, checkout screen, contact form, and artist tools are front-end demonstrations. They do not process payments or send enquiries to a server. Demo orders and gallery changes are stored in the visitor’s browser. These features should be connected to secure services or removed before being used for real transactions or customer enquiries.

## Artwork

The portfolio currently features seven paintings:

- The Red Pagoda
- A Street in Old Town
- Blue, Below
- After the Rain
- Where the Light Falls
- A Blue Coast
- Red Sails, Quiet Sea

Each painting is displayed at ₹6,000.

## Credits

Designed and developed for the Sketchy Guru artist portfolio. Paintings and artwork images are by Guru.
