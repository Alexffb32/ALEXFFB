# Project guide — Nix

A store for technical cold-weather and mountain apparel, from a fictional brand: a home page that scrolls like a climb
(the intro counts the altitude, the reviews plant flags on a ridge), a hero jacket that changes color in a gust of
snow, a page for every piece, a bag that opens from the side and a checkout. Vite with no framework: plain HTML, CSS
and JS, with GSAP and Lenis. This guide applies to any change, now or later. Read it before touching anything.

## Architecture

- **Three kinds of page**: `index.html` (the home page), `checkout.html` and one page per product in
  `product/<slug>/index.html`. The product pages are **generated**: `scripts/pages.mjs` reads `src/data/products.js`
  and writes one folder per product (an address that opens directly on any hosting, with no configuration). It runs on
  its own before `npm run dev` and `npm run build` (`predev` and `prebuild` in `package.json`). Never edit `product/`
  by hand: change the data or the generator.
- `vite.config.js`: the `sections` plugin replaces each `<!-- @section name -->` with `src/sections/name.html` and each
  `<!-- @svg name class -->` with `public/name.svg` inline (the logo arrives in the HTML, painted by the CSS). On
  subfolder pages, it fixes the relative paths of the included sections (`img/…` becomes `../../img/…`). The build
  inputs are the home page, the checkout and each folder in `product/`. `base: './'`: the `dist/` opens in any folder of
  the hosting.
- The `<head>` of each page has the script that sets the classes before anything else (`js`; `opening` while the intro
  is on screen; `ready` with `?ready` in the address, which skips the intro; `arriving` when the page came through the
  transition; `touch` with no mouse; `reduced` with reduced motion), the inline background color, the transition lock
  until `settled`, the preload of the two fonts and the sheet's `<link>`. If the JS doesn't load within 4 s, the lock
  drops and the page shows in full.
- `src/config.js`: the store as data: `BRAND` (name, the intro altitude, free shipping, the payment plan, the delivery
  time), `SIZES`, `COLORS` (the four colors of the hero jacket: screen background and ink, price, photo, thumbnail, the
  two lines at the bottom), `ACCESSORIES` (what the bag suggests), `REVIEWS` (altitude, temperature, rating, quote, name,
  the piece used and its link) and the price functions `money()` and `moneyCents()`.
- `src/data/products.js`: the catalog of the product pages (16: 8 garments and 8 accessories): name, type, description,
  specs, colors with the price and photos of each, sizes or lenses, badge. `src/data/ridge.js`: the ridge line of the
  reviews photo, in photo px.
- `src/sections/` (15): `intro`, `header`, `header-checkout`, `hero`, `bag`, `collection`, `numbers`, `mountain`,
  `climb`, `anatomy`, `accessories`, `lookbook`, `reviews`, `drop`, `footer`. The home page order is in `index.html`.
- `src/styles/` (23): three page sheets (`site.css` for the home page, `product-site.css`, `checkout-site.css`: the
  fonts and the `@import`s), `tokens.css` (colors, typefaces, units, curves), `base.css` (button, label, title,
  scrollbar), `common.css` (product card, pill, list form, the sections that slide up over the previous one),
  `mobile.css` (each section's mobile block, last) and one sheet per part.
- `src/main.js` (the home page), `src/product.js` (the product page) and `src/checkout.js` (the checkout) wire up the
  modules.
- `src/motion/` (27):
  - `ease.js`: the curves and the constants (`BREAK` = 900 px: below it, the mobile layout).
  - `scroll.js`: Lenis with a brake and the `goTo()` for anchors. `scrolling.js`: the hover lock while scrolling.
    `scrollbar.js`: the custom desktop scrollbar. `anchors.js`: the section links.
  - `preload.js` and `intro.js`: the real preload (fonts and hero photos) and the intro with the altitude.
  - `hero.js`: the colors, the title, the sizes, the "Add" button and the color swap. `gust.js`: the snow cloud of the
    swap. `snow.js`: the flakes (back and front). `depth.js`: the hero layers with the mouse. `header.js`: the bar.
  - `bag.js`: the bag (saved in `localStorage`), the card that flies to it, the suggestions and free shipping.
  - `collection.js`: the cards (size panel, favorite, grid entrance). `numbers.js`: the counting numbers.
  - `mountain.js`, `climb.js`, `anatomy.js`, `rail.js`, `lookbook.js`, `summit.js`, `drop.js`, `footer.js`: one scene
    each.
  - `reveal.js`: the titles that rise through a mask. `waitlist.js`: the email forms (drop and footer).
  - `transition.js`: the page transition. `pages.js`: the paths between the root and the product pages.
- `public/`: `logo.svg` (the logotype, inline through the plugin), `favicon.svg` and `img/` (87 images; sizes and
  recipes in `files/recipes/README.md`).

## Design system

- **Colors, by role** (`tokens.css`): `--paper` `#e6e8eb` (the light background), `--steel` `#8e9bb0`, `--slate`
  `#3b4454`, `--graphite` `#23272e`, `--ink` `#121418` (the text and the dark button), `--white` `#f7f8fa`, `--signal`
  `#ff5a1f` (the rescue orange: badge, warning, focus, bag count). Always use the role, never the loose color.
  `?theme=graphite` and `?theme=night` in the address show the other palettes.
- **The four hero colors** live in `COLORS` (`config.js`: the screen background and text) and in `VARS` (`hero.js`: the
  chip glass, the light, the mountain range, the fog and the strength of the snow logo for each color).
- **Typefaces**: variable Archivo for headlines (weight 800, condensed width of ~76–80%, all caps, line height
  0.86–0.9) and variable Geist for text. Both via Fontsource, free for commercial use.
- **Scale**: the hero is a scene (`--u` follows the screen by whichever side is tighter); the sections are site-scale
  (`--su`: 1 px up to 1280 wide). Section title 64–72 px (40 on mobile), text 15–17, label 12–13. Side margin in
  `--margin`. `--cover` (60svh) is the stretch over which a section slides up over the previous one.
- **Pieces**: `.btn` (pill with text, optional price and the arrow circle; `--dark`), `.pill` (small pill; the orange
  fills from the left on hover), `.card` (4:5 photo, badge, favorite, size panel; `--dark` on accessories), `.list`
  (the pill email field with the button inside), `.cover` (the section that slides up over the previous one, with
  rounded corners).

## Motion rules

- **Curves** (`ease.js`): `n-out` (easeOutQuint) on entrances, `n-io` (easeInOutCubic) on swaps, `n-in` (easeInCubic)
  on exits and `n-wind` on the gust (takes off and then holds a constant speed, with no braking).
- **Scrolling**: Lenis (1.05 s per gesture) capped at 1.7 screens ahead of the page: a violent gesture never crosses
  several sections. No Lenis on touch or with reduced motion.
- **Text on a step, never tied to the scroll**: what enters, enters on a timer when the scroll passes a point. Only
  images are tied to the scroll (the mountain depths, the photo window, the flying jacket, the ridge line).
- **The color swap follows the circle's edge.** Everything that changes follows the edge: the background (the new
  color's circle), the snow cloud (stuck to the edge, crosses the screen and leaves entirely on the left), the text of
  every piece marked with `data-tint` (holds the old color until the edge reaches it), the model (the new one comes in
  over the old one when the edge passes), the scene and the new title. Never change one of these outside the edge: the
  old color shows up as a flicker.
- **GSAP owns the `transform`** of everything it animates: hover on those pieces uses the individual properties
  `translate`, `scale` and `rotate`, which add up with it. A `transform` in the CSS of an animated piece is lost when
  GSAP starts.
- **Hover only with a mouse** (`@media (hover: hover)`), and nothing lights up on its own with the page scrolling under
  a still cursor (the `scrolling` class on `<html>`, set by the wheel and cleared on the first mouse move). The card
  panel opens on hover or with keyboard focus (`:has(:focus-visible)`).
- **Sections that slide up over the previous one** (`.cover`: the loose jacket, the accessories, the lookbook, the
  reviews, the footer): the previous one has `+ var(--cover)` of height and a pinned stage (`position: sticky`). A new
  section between two: do the same.
- `prefers-reduced-motion`: no Lenis, no intro, no scenes tied to the scroll; the color swap still works.

## Mobile: rules that don't break

1. **Never scroll sideways.** Nothing goes past the screen width, in any state (intro, open bag, entrance animation).
   Fix the source (title too big, `100vw`, rail without `overflow`). The accessories row is on purpose and stays inside
   its own container, with `overflow-x: auto` and snapping.
2. **The script never fights the finger.** On touch, scrolling is native: Lenis doesn't drive the finger, anchors use
   the browser's scrolling and nothing calls `scrollTo` while the finger or the momentum is scrolling. The accessories
   rail tied to the scroll only exists on desktop; on mobile it's the native row.
3. **Images that fit in memory.** Photos at the size they're used (the recipes `README.md` has the table),
   `loading="lazy"` outside the first screen and nothing kept decoded besides the hero photos.
4. **No rebuilding the stage every frame.** Heights are `svh`, never `vh` or `dvh`; the snow and the gust ignore a
   `resize` that only changes the height by less than 120 px (Safari's bar hiding and coming back).
5. Fields with a 16 px font (below that the iPhone zooms on tap) and 44 px touch targets.

What's different on mobile: the hero with the title at the top, the colors in a column next to the hood and the buy
box at the bottom over a gradient of the background (on the swap, clipped by the same circle); the big peak behind the
sentence; the accessories in the drag row; only the current flag with its altitude; the footer with the name and the
people at the same scale (the name block has its own unit, the width divided by 1152); the product page with the buy
box right after the name.

## How to check

- `npm run build` with no error and no warning; `npx vite preview` and the whole store on desktop and mobile (390 ×
  844, and also 393 × 659, the iPhone height with the bars, in the browser's device mode).
- The intro (logo, altitude climbing to 22,838 ft, the doors on the diagonal); the four colors (the gust crosses and
  leaves on the left, no spot flickers the old color); size + "Add" (the card flies, the bag opens); the bag
  (quantity, remove, suggestions, free shipping over $150); "Check out" through to the confirmation; a product page
  (color, size, add, the photo index) and the way back through the transition; the footer with the people on the
  letters.
- Reload a few times: the page never shows unstyled, and `?ready` skips the intro.
- The keyboard: Tab through everything, with visible orange focus; arrow keys change color and size; Esc closes the
  bag.

## Customize

Applies to any change, now or later.

### The three questions
1. Is it the demo, the person's store, or loose pieces?
2. What material do they already have (the logo, the products with name, price, colors and sizes, the photos, the
   contact details, the reviews) and what's missing?
3. What do they want to keep from the demo (the color swap with the snow, the bag and checkout, the product pages, the
   climb with the altitude, the loose jacket with the labels, the reviews on the ridge, the next-release countdown)?

### What changes and where

| what | where | needs new material? |
|---|---|---|
| Name and logo | `public/logo.svg` (header, intro, transition), `img/brand-snow.webp` (the big logo behind the model and the mountain), `BRAND.name` in `config.js`, the `<title>` of `index.html`, `checkout.html` and the generator (`scripts/pages.mjs`), the giant name in `footer.html` | the logo as a one-color SVG and a white version with alpha for the big logo. A name with a different number of letters: measure the width of the name on desktop in `--u` and change the `1152` in the mobile block in `mobile.css`; the footer people live in `footer.css`, from the middle of the name |
| The hero jacket | `COLORS` in `config.js`, `VARS` in `hero.js`, the four photos and the four chips in `hero.html` (the first color's copy is also in the HTML), the Sérac in `products.js` | the photos of each color in the same framing (below) |
| Fewer than four colors | remove the chip (`<li>`), the photo (`<img data-model>`) and the entry in `COLORS` and in `VARS` | no |
| Products | `src/data/products.js` (the pages rebuild on their own) and the home page cards in `collection.html` and `accessories.html` (`data-product` with the same slug, name, price, photo and the `product/<slug>/` link) | the photos of each product (look, detail, back) |
| Bag suggestions | `ACCESSORIES` in `config.js` | no |
| Shipping, payment plan, promo code | `BRAND` in `config.js`; the shipping rates and the `NIX10` test code in `checkout.js` | their rules |
| Numbers | `numbers.html` (the value in `data-count`, the unit, the caption) | real numbers and the macro photos |
| Scene copy | `mountain.html`, `climb.html`, `anatomy.html` (the jacket labels sit at `--x`/`--y`, in % of the photo), `lookbook.html` | no |
| Reviews | `REVIEWS` in `config.js` (one flag per review, the last one at the summit) | real reviews, with permission; without them, remove the section from `index.html` |
| Next release | `drop.html` and the date in `drop.js` (today relative to the visit, so the demo never reaches zero: for a real release, set a fixed date) | the date and the product |
| Footer and contact | `footer.html`, the `@nix.example` email and the example address | their contact details |
| Colors and fonts | `tokens.css` and the `@import`s of the three page sheets | no; only fonts free for commercial use |

**The checkout charges nothing.** It validates the form and shows the confirmation, but it isn't connected to payments
or inventory. To sell, connect a payment provider (Stripe, PayPal, Square, Shopify Payments…) or move the catalog to a
store platform. Say this plainly before publishing.

### The person's material

In this store the character is one cut-out figure seen from behind, arms open and feet off the ground, in four black (also white on the product pages)
t-shirts (`hero-*`, `prod-*`, `detail-*`, `back-*`, `mini-*`, `person-*`, one per design: pitch = Anti University, ice =
O Mundo Real, chrome = Gente Qualificada, signal = No Degree Required). A new t-shirt needs those photos, an entry in
`products.js` and a card in `collection.html`; to be in the hero as well, a color in `COLORS` and `VARS`.

The demo photos show the demo jackets: no prompt turns the jacket in one photo into another. For each photo, from the
simplest to the most work: (1) keep the demo's until theirs arrives; (2) use their photos in the right format; (3)
generate the series with the recipes in `files/recipes/` (the `README.md` gives the order, the reference and the
sizes).

- **The hero**: one photo per color, the person (or the product) standing, facing the camera, from the top of the head
  to mid-thigh, shoulders filling ~55% of the width, **with no background** (PNG/WebP with alpha, 1024 × 1536), all
  four in the same framing. A photo with a background won't work: the color screen sits behind it.
- **Cards and product pages**: 4:5 (720 × 900 on the cards; 900 × 1125 for detail and back), plain light background for
  garments, graphite for accessories.
- **Without the gust**: delete the `wind.blow(…)` call in `hero.js`; the swap still runs through the circle and the
  snow.
- The mountain, the ridge and the mountain range are generic and can stay. If you replace the ridge photo, redo the
  points in `src/data/ridge.js`.

### Rules when swapping
- No made-up data passed off as theirs: price, size, specs, number, review, rating, address, email and phone they
  didn't send stay `[fill in]` (never in the hero title).
- The same slug in `products.js`, on the home page card and in the link: the slug is the product page's address.
- Keep what makes the effect: the four photos in the same framing, the swap along the circle's edge, the text on a
  step, the sections that slide up over the previous one with a pinned stage.
- After swapping, run the whole store: the four colors, the bag, the checkout through to the confirmation, a product
  page and mobile.
- No real city in the demo; in the person's store, their own address.
- Finish with the list of what is still from the demo: the 87 photos in `public/img/` (the jackets, the accessories,
  the scenes, the lookbook, the footer people), the name and the logo, the 16 products with prices and specs, the four
  numbers, the seven reviews and the 4.9 rating, the "Albedo" drop and its date, the example email and address, the
  checkout with no payments.
