<div align="center">

<br />

# M A N A R A
### **Dubai Private Estates · 360° Spatial Real Estate Experience**

*Walk Inside Your Next Dubai Home — Before You Ever Arrive.*

<br />

[[https://img.shields.io/badge/Live%20Demo-Cloudflare%20Workers-A67C52?style=for-the-badge&logo=cloudflareworkers&logoColor=F5F1EA]](https://manara-dubai.alsharabihudhaif.workers.dev/)

<br />

[[https://img.shields.io/badge/Next.js-16-161412?style=for-the-badge&logo=next.js&logoColor=F5F1EA]](https://nextjs.org/)
[[https://img.shields.io/badge/React-19-161412?style=for-the-badge&logo=react&logoColor=C9A67E]](https://react.dev/)
[[https://img.shields.io/badge/Three.js-WebGL%20GLSL-A67C52?style=for-the-badge&logo=threedotjs&logoColor=F5F1EA]](https://threejs.org/)
[[https://img.shields.io/badge/GSAP-3.14%20ScrollTrigger-161412?style=for-the-badge&logo=greensock&logoColor=C9A67E]](https://gsap.com/)
[[https://img.shields.io/badge/Tailwind%20CSS-v4-161412?style=for-the-badge&logo=tailwindcss&logoColor=F5F1EA]](https://tailwindcss.com/)
[[https://img.shields.io/badge/TypeScript-5-A67C52?style=for-the-badge&logo=typescript&logoColor=F5F1EA]](https://www.typescriptlang.org/)

<br />

**English (Primary · LTR)** &nbsp;·&nbsp; **العربية (Secondary · RTL)** &nbsp;·&nbsp; **AED · USD · SAR · EUR**

**Live Site:** [manara-dubai.alsharabihudhaif.workers.dev](https://manara-dubai.alsharabihudhaif.workers.dev/)

</div>

---

## Overview

**MANARA** is an editorial-grade luxury real estate platform crafted for the **Dubai ultra-prime residential market** (Palm Jumeirah, Downtown Dubai, Emirates Hills, Jumeirah Bay Island, DIFC, and Dubai Hills).

Designed with **Awwwards Site of the Day** discipline, MANARA replaces cluttered property portals with calm architectural storytelling, a **4-layer WebGL depth Hero**, **lazy-loaded Three.js 360° walkthroughs**, an instant **Dubai Investment & 4% DLD Calculator**, and seamless **English / Arabic (LTR / RTL)** switching.

---

## Visual Identity & 60–30–10 Design System

Every surface, border, typography scale, and WebGL shader follows a strict **60–30–10 quiet-luxury color architecture** inspired by sunlit Dubai limestone, espresso shadow, and brushed architectural bronze.

| Ratio | Role | Palette | Hex |
| :---: | :--- | :--- | :--- |
| **60%** | Dominant Canvas & Open Space | [https://img.shields.io/badge/%20-%23F5F1EA-F5F1EA?style=flat-square] Sunlit Travertine & Alabaster | `#F5F1EA` / `#FAF8F4` |
| **30%** | Architectural Structure & Ink | [https://img.shields.io/badge/%20-%23161412-161412?style=flat-square] Deep Espresso & Warm Sand | `#161412` / `#E6DEC8` |
| **10%** | Prestige Accents & 360° Focus | [https://img.shields.io/badge/%20-%23A67C52-A67C52?style=flat-square] Burnished Architectural Bronze | `#A67C52` / `#C9A67E` |

### Brand Mark & Typography
- **Bespoke Vector Wordmark:** Custom redrawn SVG **`MANARA`** logo integrating Dubai's iconic **Burj Al Arab sail, helipad, and spire** directly into the first **`A`**, unified across both English and Arabic views.
- **English Editorial Pairing:** `Cormorant Garamond` (Display) + `Plus Jakarta Sans` (UI).
- **Arabic Editorial Pairing:** `Amiri` (Display) + `IBM Plex Sans Arabic` (UI).
- **Iconography:** `@phosphor-icons/react` strictly in optical **`light`** weight (`fill` on saved bookmarks).

---

## Signature Engineering Highlights

### 1. Four-Layer Independent Depth Hero (`Three.js` + `GLSL` + `GSAP`)
The hero is engineered as **four independently controlled parallax planes** (`app/components/hero/layers/`):
- **Layer 1 — Live GLSL Color-Graded `VideoTexture` (`0.2x`):** Streams a seamless 15.8s **Forward → Reverse boomerang MP4** (`+faststart`, zero jump-cut) through a custom GLSL fragment shader that neutralizes harsh blue LEDs into Espresso & Bronze in real time. Includes a **113 KB Frame-0 poster** rendered inside the *same* GLSL shader so slow connections see the graded terrace instantaneously before smoothly crossfading (`uVideoMix: 0 → 1`) into live motion.
- **Layer 2 — Midground Atmospheric Embers (`0.55x`):** Subtle Three.js warm bronze light motes floating cleanly between the film and typography.
- **Layer 3 — Direct Minimalist Statement (`0.85x`):** High-contrast centered editorial headline (*"Walk Inside Your Dubai Home."*) revealed behind symmetrical center-splitting architectural doors.
- **Layer 4 — Foreground Threshold Portal (`1.35x`):** Sculpted architectural side pillars and bronze corner ticks that part outward as you scroll, creating a physical walk-through depth effect while framing the hero into a rounded Travertine gallery plate.

### 2. Morphing Floating Capsule Navbar & Fullscreen Atelier Menu
- Starts clean and transparent over the hero, then morphs smoothly on scroll into a **floating frosted Travertine capsule** with a GPU-accelerated **Burnished Bronze scroll progress hairline**.
- Features **kinetic dual-roll hover links**, **magnetic micro-interactions (`GSAP quickTo`)**, instant **EN / العربية** switching, and a fullscreen **GSAP `clip-path` Atelier Curtain Menu** with interactive Dubai residence photo previews on hover.

### 3. Blueprint Philosophy & Inline Architectural Windows
- **Live SVG Architectural Blueprint:** Golden-ratio compass arcs and drafting sightlines draw dynamically via `GSAP ScrollTrigger` (`strokeDashoffset` scrub).
- **Inline Photo Windows:** Clickable pill-shaped architectural frames embedded directly within the headline that expand on hover and link straight to flagship residences.
- **Quiet Dubai Market Ledger:** Smooth GSAP counters highlighting curated volume, average rental yield, 360° verification, and prime communities.

### 4. Performance-First Lazy `360°` Spatial Viewer
- Built with **React Three Fiber** & **Drei** (`OrbitControls`, `Html` 3D anchors, inverted panoramic chamber with mirrored seamless wrap).
- **Mobile-Safe Lazy Loading:** Heavy WebGL textures mount *only* after the visitor clicks **"Launch 360° View"** or switches to the **Interactive 360° Tour** tab.
- Supports **room-to-room stepping**, **pulsing bronze info hotspots**, zoom controls, and a **Furnished / Architectural View** toggle.

### 5. Property Detail Crown Jewel (`/property/[id]`)
- **Dubai Mortgage & ROI Calculator:** Interactive sliders for Down Payment (`20%–80%`), Loan Term (`5–25 yrs`), and Interest Rate, outputting real-time **Monthly Payment**, official **4% Dubai Land Department (DLD) Fee**, and **Estimated Annual Rental Return**.
- **Multi-Currency Engine (`AED / USD / SAR / EUR`):** Instant conversion synced across every card, calculator, comparison table, and detail page (`localStorage` persisted).
- **Sticky Private Advisor & Smart WhatsApp Concierge:** Toggle between **In-Person Visit** and **Live Video Call**, pick a time slot, or launch **WhatsApp** pre-filled with the exact residence name, reference code, and price.
- **Zero Dead Buttons:** Working **Save**, **Share**, and **Side-by-Side Compare (up to 3 residences)** with a floating `CompareTray` persisted in `localStorage`.

### 6. Living GSAP Scroll-Driven Footer
- Features a **scroll-scrubbed Dubai enclaves marquee**, **opposing parallax headline lines**, a **scroll-rotating Magnetic `360°` Orb**, cascading columns, and an edge-to-edge monumental **`MANARA`** wordmark with a live **Burnished Bronze cursor spotlight**.

---

## Project Architecture

```text
app/
├── components/
│   ├── brand/
│   │   └── ManaraLogo.tsx                 # Custom Burj Al Arab "MANARA" vector SVG mark
│   ├── hero/
│   │   ├── ManaraHero.tsx                 # 4-layer GSAP entrance & scroll depth director
│   │   └── layers/
│   │       ├── HeroBackdropLayer.tsx      # GLSL VideoTexture + Frame-0 Poster handoff (0.2x)
│   │       ├── HeroMidgroundLayer.tsx     # Three.js warm bronze atmospheric embers (0.55x)
│   │       ├── HeroTypographyLayer.tsx    # High-contrast centered editorial headline (0.85x)
│   │       └── HeroForegroundLayer.tsx    # Walk-through architectural threshold portal (1.35x)
│   ├── layout/
│   │   ├── Navbar.tsx                     # Floating capsule morph + Fullscreen Atelier Menu
│   │   └── Footer.tsx                     # Scroll-driven marquee, parallax & spotlight wordmark
│   ├── providers/
│   │   └── SmoothScrollProvider.tsx       # Lenis smooth inertia scroll synced to GSAP
│   ├── ui/
│   │   ├── ArchitecturalIcons.tsx         # Centralized Phosphor Icons (light weight)
│   │   ├── CompareTray.tsx                # Floating comparison bar & side-by-side modal
│   │   └── Magnetic.tsx                   # Elastic GSAP pointer-attraction wrapper
│   ├── ValueProp.tsx                      # SVG Blueprint Philosophy + Inline Windows + Metrics
│   ├── SpatialShowcase360.tsx             # Lazy-loaded homepage Three.js 360° chamber
│   ├── FeaturedProperties.tsx             # Category filters + multi-currency Dubai grid
│   └── ArtisticPropertyCard.tsx           # Editorial residence card with Save/Compare/Share
├── context/
│   ├── LanguageContext.tsx                # Instant EN (LTR) <-> AR (RTL) switching
│   ├── CurrencyContext.tsx                # Live AED / USD / SAR / EUR formatting
│   └── PortfolioContext.tsx               # localStorage Favorites & 3-Residence Compare state
├── data/
│   ├── properties.ts                      # 9 curated Dubai luxury residences with coords & yields
│   └── translations.ts                    # Complete bilingual EN / AR dictionary
└── property/[id]/
    ├── page.tsx                           # Dynamic Next.js App Router property route
    ├── PropertyDetailClient.tsx           # Detail page, Sticky WhatsApp Card & Similar Homes
    ├── PropertyGallery.tsx                # Editorial photo grid + full-screen lightbox
    ├── PropertyTour360.tsx                # Built-in 360° Three.js room-to-room viewer
    └── PropertyInvestmentCalculator.tsx   # Dubai Mortgage, 4% DLD Fee & Rental Return tool
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router · Turbopack) & React 19 |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS v4 (CSS Custom Properties + Logical RTL Utilities) |
| **3D & Shaders** | Three.js · `@react-three/fiber` · `@react-three/drei` · Custom GLSL |
| **Motion & Scroll** | GSAP 3.14 (`ScrollTrigger`, `@gsap/react`) · Lenis Smooth Scroll |
| **Icons** | `@phosphor-icons/react` (`weight="light"`) |
| **Deployment** | Cloudflare Workers (Edge Hosting) |

---

## Getting Started

```bash
# 1. Clone the repository
git clone [https://github.com/HudhaifaSharabi/manara-dubai.git](https://github.com/HudhaifaSharabi/manara-dubai.git)
cd manara-dubai

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to experience **MANARA Dubai**.

### Scripts
- `npm run dev` — Run local development server
- `npm run build` — Build optimized production bundle
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint verification

---

## Architecture Milestones & Planned Enhancements

- **Brand & 60–30–10 Theme:** Custom Burj Al Arab `MANARA` vector mark, Travertine/Espresso/Bronze design tokens, EN/AR bilingual engine
- **Awwwards Hero, Navbar & Footer:** 4-layer WebGL GLSL boomerang hero, floating capsule navbar + Atelier menu, living GSAP footer
- **Philosophy, 360° Showcase & Portfolio:** SVG blueprint drafting, lazy Three.js 360° chamber, multi-currency switcher, favorites & compare tray
- **Property Detail Experience:** Built-in 360° viewer, Dubai Mortgage & 4% DLD calculator, sticky smart WhatsApp booking card
- **Planned Enhancements:** `/properties` URL-driven search with interactive split Dubai map & dedicated `/compare` route

---

<div align="center">

<sub>Designed & Engineered for **MANARA Private Estates · Dubai**</sub>

</div>