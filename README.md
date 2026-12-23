# Cpabossaffiliate LLC — Website

Next.js (Pages Router) + Tailwind CSS.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static site -> out/ (upload to cPanel public_html)
```

## Where things are
All page text lives in `data/`, so content can be edited without touching layout code:

| Page | Component | Content |
| --- | --- | --- |
| Home | `pages/index.js` | `data/site.js` (also company details, nav links, image paths) |
| About Us | `pages/about.js` | `data/about.js` |
| Products | `pages/products.js` | `data/products.js` |
| Leadership | `pages/leadership.js` | `data/leadership.js` |
| Our Partners | `pages/our-partners.js` | `data/partners.js` |
| What's New | `pages/whats-new.js` | `data/whatsNew.js` |
| Contact | `pages/contact.js` | `data/site.js` (`contactPage`) |

Shared pieces are in `components/` (`Layout`, `Navbar`, `Footer`, `PageHeader`, `Photo`, `Icons`, `Logo`).

## Contact form
The form on `/contact` runs in demo mode until `contactPage.formEndpoint` in `data/site.js` is set to a Formspree form URL.

## Images
Images live in `public/images/` (leaders in `leaders/`, partner logos in `partners/`, What's New photos in `whats-new/`)
and the hero video in `public/videos/hero.mp4`. A missing photo shows a soft gradient; a missing logo or leader photo
falls back to text/initials.
