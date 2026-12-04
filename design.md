# Design System Specification: Saudagar WP Storefront

Source-driven spec extracted from 4 reference screenshots with `antislop-pixel`. Every measured value below comes from those images. Values that could not be measured (font family, hover colors, focus rings) are marked as unresolved rather than invented.

---

## 1. Design Read

- **Page kind:** digital-asset marketplace storefront (UI kits, icons, illustrations, templates).
- **Audience:** Indonesian designers, developers, and small business owners buying ready-made visual assets.
- **Visual language:** light, airy, catalogue-first marketplace. Near-white blue-grey canvas, white cards, one strong purple accent, dense but calm type.
- **Dials:** ENERGY 2 / RHYTHM 2 / MOTION 1.
  - ENERGY 2: the purple CTA and full-color product art carry the page; the shell stays quiet.
  - RHYTHM 2: repeated card grids, with two hero/section breaks (text + mockup, then catalogue).
  - MOTION 1: hover states only, no scroll animation visible.
- **Identity motif:** purple rounded logo mark plus the "SAUDAGAR" wordmark; white product cards floating on a `#f6f8fd` field; product art provides nearly all the page color.

---

## 2. Source & Canvas

| Item | Value |
|---|---|
| Input mode | Multi-screenshot (4 PNG) |
| Source files | `Screenshot 2026-12-04 222217.png`, `...222226.png`, `...222237.png`, `...222246.png` |
| Full page coverage | header + hero, features, latest products, product grid, footer |
| Screenshot pixels | 1903 x 647, then 1903 x 786 / 787 |
| Device pixel ratio | 1.25 |
| CSS viewport | 1522 x 518 |
| Content column | x 353 to 1167 CSS (814 CSS wide, centered) |
| Page background | `#f6f8fd` |

All measurements below use CSS px (screenshot pixels divided by 1.25).

---

## 3. Layout & Spacing

### Container
- Content is a single centered column with `max-width: 815px` (measured 814 CSS, 1018 device px).
- Side gutters breathe heavily: about 353 CSS px on each side at the 1522 CSS viewport.
- The same column edge aligns the header logo, hero text, first card, and footer brand column.

### Vertical rhythm (measured)
| Region | Measurement |
|---|---|
| Header height | 86 CSS (107 device px) |
| Hero block | text starts 152 CSS from top; hero art 306 CSS tall |
| Hero to first section | about 90 CSS of clear canvas |
| Section title to subtitle | 22 CSS gap |
| Subtitle to card grid | 26 CSS gap |
| Feature card height | 187 CSS |
| Product card height | 241 CSS |
| Product card image area | 188 CSS tall (approx. 4:3 landscape, 255 x 188) |
| Product card info block | 53 CSS |
| Grid column gap | 25 CSS |
| Grid row gap | 27 CSS |
| Footer top padding | about 46 CSS; copyright bar 39 CSS |

### Spacing scale
Use a 4px base. Observed steps: 4, 8, 12, 16, 20, 24, 28, 32, 48, 64, 80. Section padding is large (about 72 to 90 CSS); card internals are tight (16 to 20 CSS).

### Grids
- Features: 3 equal columns, 255 CSS each.
- Products: 3 equal columns with 25 CSS gaps; rows repeat without visual variation.
- Footer: 4 columns: brand/about, featured products, links, office. Measured left edges approx. 353, 560, 762, 961 CSS.

---

## 4. Color System

Sampled exact values from flat regions.

| Token | Value | Measured role | Usage |
|---|---|---|---|
| `--bg-page` | `#f6f8fd` | 3,001,626 px sample | page canvas, footer band |
| `--surface` | `#ffffff` | 458,160 px sample | header bar, cards, footer panels |
| `--text` | `#34364a` | dominant text glyph color | headlines, nav, card titles, footer headings |
| `--text-price` | `#9f9fb0` | price labels | product price, secondary meta |
| `--accent` | `#9525ea` | CTA fill, cart badge | primary button, active icon accents |
| `--accent-logo` | `#9134e4` | logo mark | logo tile only |
| `--accent-soft` | `#e9f2f8` | product art tile | light illustration backgrounds (content, not UI) |
| `--dark-block` | `#464646` | hero mockup | hero editor mockup shell (media) |
| `--border` | `#c9d0e0` measured edge, antialiased 1px | card outline | use a 1px card border around this value |
| `--whatsapp` | `#25d366` | floating chat button | fixed action only |

Dark product art colors seen in media (`#3e38ea`, `#186e56`, `#fbbb33`, `#fc9c13`, `#e3267d`, `#7667bf`, `#1573fe`) are **content**, not interface tokens. Do not promote them into the UI palette.

### Contrast (computed WCAG)
| Pair | Ratio | Verdict |
|---|---|---|
| `#34364a` on `#f6f8fd` | 11.15:1 | PASS AA |
| `#ffffff` on `#9525ea` | 5.63:1 | PASS AA |
| `#9f9fb0` on `#ffffff` | 2.61:1 | **FAIL AA** (observed in reference) |
| `#9f9fb0` on `#f6f8fd` | 2.45:1 | **FAIL AA** |
| `#25d366` with white icon | 1.98:1 | icon-only, but low: use `#128c4a` for the glyph if text is ever added |

For a rebuild, keep the visual intent but fix the price token to about `#6b7280` (4.55:1 on `#f6f8fd`). If strict fidelity to the reference matters more than AA, record the deviation explicitly.

### Palette rule
Two core neutrals (`#f6f8fd`, `#34364a`), one surface (`#ffffff`), one accent (`#9525ea`). Product art may add unlimited colors because it is photography/illustration content.

---

## 5. Typography

**Family:** unresolved. Screenshots do not expose font names, and no OCR/font metadata is available. Visual class is a geometric grotesque with double-storey lowercase `a`, straight `l`, and rounded terminals. Weights used: 400 body, 500 nav, 700 headings. Choose one family for the rebuild and compare against the reference at the same sizes; do not mix families.

### Type scale (measured)
| Token | Size | Line height | Weight | Measured evidence |
|---|---|---|---|---|
| Display / H1 | 44px | 50px (1.14) | 700 | 32 CSS glyph height, 62 device px line step |
| Section / H2 | 24px | 32px (1.33) | 700 | 16 CSS cap height |
| Card title / H3 | 15px | 22px (1.47) | 700 | 11 CSS cap height |
| Nav | 15px | 22px | 500 | 8 CSS cap height |
| Body large (hero) | 18px | 23px (1.28) | 400 | 29 device px line step |
| Body default | 15px | 23px (1.53) | 400 | feature and footer copy |
| Eyebrow | 13px | 18px | 400 | "1000+ Pelanggan puas dengan produk kami" |
| Price | 13px | 18px | 400 | `#9f9fb0`, 15 CSS visual weight |

Rules:
- H1 breaks to three lines at desktop: "Buat Desain / Profesional / Makin Cepat". Keep the manual break; do not let it reflow into two lines.
- Section headings are centered; H1 and body are left-aligned.
- Letter spacing is default. No uppercase tracking anywhere except the logo.
- Numeric price copy keeps the `Rp` prefix with no space: `Rp120,000`.

---

## 6. Components

### 6.1 Header
- Height 86 CSS, surface `#ffffff`, no visible shadow; separated from the page only by tone change.
- Left: logo mark (purple rounded square with white ribbon glyph) + uppercase "SAUDAGAR" wordmark, 19px, weight 800.
- Center-right nav: Produk, UI Kits, Illustrations, Icons, Blog. 15px, weight 500, color `#34364a`, gap about 26 CSS.
- Right icon row: search, account, wishlist, cart. Icons are thin 1.5px stroke, 20 CSS. Cart carries a purple `0` badge.
- Nav items are plain text links. No pill background, no underline, no active state visible.

### 6.2 Hero
- Two columns inside the 815px container: text left (about 60%), media right (about 40%).
- Eyebrow row: 40 CSS rule line + 13px grey sentence, aligned to the H1 left edge.
- H1: 44px, three lines, `#34364a`, tight line height.
- Paragraph: 18px, max width about 350 CSS.
- CTA: `#9525ea`, white 15px label, radius 8px, padding about 14 x 26 CSS, no shadow, no arrow. Label: "Lihat Semua Produk".
- Media: a dark editor application mockup, 407 x 306 CSS, radius 8px. Treat it as replaceable media, not a UI panel to rebuild.

### 6.3 Section heading
- Centered H2 24px/700, followed by a 15px muted sentence.
- No eyebrow badge, no decorative line, no icon.
- Section gap is the only separator; no background alternation between feature and product sections (both sit on `#f6f8fd`).

### 6.4 Feature cards
- 3 equal white cards, 255 x 187 CSS, 1px border, radius 8px, no shadow.
- Content stack: centered purple line icon (about 44 CSS), 16px gap, 15px bold title, 15px body copy centered on two lines.
- Icons: sparkle/star cluster, document, globe/shield. They are decorative and can be replaced with an inline SVG of the same meaning.
- Cards are not links and have no hover state.

### 6.5 Product card
- White card, radius 8px, 1px border, no shadow. Total 255 x 241 CSS.
- Media area 255 x 188, full-bleed to the card top, product artwork with a colored field.
- Top-right heart (wishlist) sits over the media at 12 CSS inset.
- Bottom-left of media: small platform badges (Figma, XD, PS, AI, etc.) at 8 CSS inset.
- On hover, a black bottom bar "TAMBAH KE KERANJANG" appears across the media bottom (observed on one card). Bar is `#1e1e1e` with white 11px uppercase text.
- Info block: 16 CSS padding. Title 15px/700. Price 13px `#9f9fb0`.
- Card is a link to the product detail page.

### 6.6 Load more
- Centered outlined button, white fill, 1px `#c9d0e0` border, radius 6px, about 198 x 40 CSS, 15px label.
- Label: "Tampilkan Lebih Banyak". No arrow.
- Single control; it appends the next product row.

### 6.7 Footer
- 4 columns on `#f6f8fd`, top padding about 46 CSS.
- Column 1: "Saudagar WP" 20px/700, 15px description, social icon row (Facebook, Instagram, YouTube, TikTok).
- Column 2: "Produk Unggulan", three thumbnail rows: 48px image, title 14px/700, price 13px.
- Column 3: "Link Penting", four 15px links.
- Column 4: "Kantor", address, phone, email in 15px.
- Bottom bar: 39 CSS tall, centered 13px copyright, subtle top border. Text: "Hak Cipta Saudagar WP - Digital. Semua Hak Dilindungi".

### 6.8 Floating actions
- Bottom right stack: back-to-top circle (44 CSS, grey `#8a8d99` with white chevron) above a WhatsApp circle (44 CSS, `#25d366` with white phone glyph).
- Fixed, 24 CSS inset from the right and 24 CSS from the bottom.
- These are utility actions: scroll to top and open WhatsApp chat. Do not add more floating buttons.

---

## 7. Interaction & Motion

| Interaction | Behavior | Evidence |
|---|---|---|
| Product card hover | black "TAMBAH KE KERANJANG" bar slides or fades in at the bottom of the media | observed on the Kopicino card |
| Nav link hover | color shift only; no layout shift | not captured, assume color only |
| Button hover | darken accent or border; no lift or shadow | not captured, keep minimal |
| Wishlist heart | toggles filled/unfilled | icon present, state not captured |
| Load more | appends the next 3 cards, stays in place | control present |
| Back to top | smooth scroll to top | utility present |

- No entrance animations, parallax, scroll reveals, or auto-carousels in the reference.
- Transition duration: about 150 to 200ms, ease-out. Do not animate anything on load.
- Respect `prefers-reduced-motion`: disable the hover bar transition and the smooth scroll.

---

## 8. Content & Copy Patterns

- Indonesian, direct, benefit-first. No hype words.
- Hero eyebrow: "1000+ Pelanggan puas dengan produk kami".
- Hero body names the actual inventory: template, font, icon.
- Section titles: "Layanan Terbaik Untuk Anda", "Produk Terbaru".
- Card titles name the asset and format: "Rocket Start Up Vector", "SEO Icon Vector", "Genius - Learning & Course Web Design".
- Prices use `Rp` plus thousands separator with a comma: `Rp120,000`.
- Footer description: "Saudagar WP merupakan tema toko online yang dibuat khusus untuk WordPress dan WooCommerce."

Note: the "1000+ pelanggan" figure is a claim in the reference, not verified data. A rebuild must either verify it or drop it.

---

## 9. Accessibility Observations

Observed in the reference:

1. Price text `#9f9fb0` on white is 2.61:1, below AA. Fix to `#6b7280` or darker.
2. Nav and body language rely on color only for hierarchy; acceptable here because weight also changes.
3. Icon-only header controls need `aria-label` (search, account, wishlist, cart). The reference shows no labels.
4. The floating WhatsApp button needs an accessible name; the back-to-top button too.
5. Product card hover-only "add to cart" is not keyboard reachable. A rebuild must show the control on focus-within as well as hover.
6. Footer social icons need accessible names.
7. All focus styles are unverified from screenshots. Provide a visible 2px `#9525ea` focus ring with 2px offset.

---

## 10. Rebuild Checklist

- [ ] Centered 815px container; 3-column card grids with 25px gaps.
- [ ] Page `#f6f8fd`, surface `#ffffff`, text `#34364a`, accent `#9525ea`.
- [ ] H1 44/50, H2 24/32, card title 15/22, body 15/23.
- [ ] Header 86px, logo + 5 nav links + 4 icon actions.
- [ ] Hero: text left, media right 407x306, purple CTA text "Lihat Semua Produk".
- [ ] Feature row: 3 white bordered cards, centered purple icon.
- [ ] Product grid: media 255x188, heart overlay, platform badges, hover add-to-cart bar.
- [ ] "Tampilkan Lebih Banyak" outlined button.
- [ ] Footer: 4 columns plus copyright bar.
- [ ] Floating back-to-top and WhatsApp buttons.
- [ ] Mobile: stack hero, 1 to 2 column product grid, nav collapses to a menu; 44px tap targets.
- [ ] Replace price color with an AA-safe grey.
- [ ] Add real alt text, labels, and visible focus states.

---

## 11. Deviations & Unresolved Values

- **Font family:** unresolved from screenshots. Size and line-height are measured; family must be chosen and compared at rebuild time.
- **Hover colors / focus rings / disabled states:** not captured in the 4 screenshots. The spec above states the minimum behavior; exact colors need a live source.
- **Card border exact hex:** sampled antialiased edge `#c9d0e0`; the true 1px border is likely lighter. Verify on rebuild.
- **Screenshot canvas mismatch:** the first shot is 647px tall, the rest 786/787px. This is a viewport crop difference, not a layout change; no section appears missing.
- **"1000+ pelanggan" claim:** present in the reference, unverified. Treat as copy to replace, not data to trust.
- **Product artwork:** all card and hero imagery is copyrighted third-party content. Use neutral placeholders or licensed substitutes in a rebuild.
