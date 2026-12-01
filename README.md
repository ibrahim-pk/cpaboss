# Cpabossaffiliate LLC — Website

Next.js (Pages Router) + Tailwind CSS.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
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
The form on `/contact` runs in demo mode: it validates input and shows the success message, but does not send anything.
`pages/api/contact.js` is a ready endpoint (validation + server log); to receive messages, add a mail provider there
and replace `sendDemoMessage()` in `pages/contact.js` with a `POST` to `/api/contact`.

## Images
Images live in `public/images/` (leaders in `leaders/`, partner logos in `partners/`, What's New photos in `whats-new/`)
and the hero video in `public/videos/hero.mp4`. A missing photo shows a soft gradient; a missing logo or leader photo
falls back to text/initials.
