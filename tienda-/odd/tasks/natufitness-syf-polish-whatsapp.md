# SYF-style mega menu, simpler header, WhatsApp order notices

## Objective
Match syf.ec where the user asked (video 2026-11-27) and let the owner dispatch orders by
email and WhatsApp with no paid API. Deploy to the VPS; commits dated 2026-11-30 (not pushed).

## Requirements (from the video)
1. "Nuestros productos" mega menu like syf.ec: per subcategory a tile (title + chevron) with
   quick-link chips under it, and a "Recomendado por usuarios" column with 5 numbered products.
   NatuFitness has no 3rd category level, so chips = top brands of that subcategory
   (link: category URL + `?q=Marca-<Brand>`).
2. No customer login icon / accounts: everything goes through WhatsApp. Guest checkout stays.
   The owner opens the panel with his own bookmark (no admin link on the storefront).
3. Section titles a bit more eye-catching, keeping the SYF look.
4. Orders: per-order "Avisar por WhatsApp" (wa.me link with a prefilled message by state) and a
   tracking number (guía) field when marking "Enviado" (stored as the order tracking number, so it
   also goes in the "Enviado" email).
5. VPS ready to switch to the owner's domain (VPS available until March 2026; then his own VPS).

## Out of scope
Combos, Vital Coins, Blog (NatuFitness does not need them).

## Tasks
- [x] T1 Mega menu data (brands per subcategory, 5 recommended per top category), cached
- [x] T2 Mega menu template + CSS like syf.ec (desktop) and mobile still usable
- [x] T3 Remove customer sign-in icon and account links; keep guest checkout
- [x] T4 Bolder section titles
- [x] T5 Orders: tracking number on "Enviado" + WhatsApp notice button per state
- [x] T6 Domain switch notes for the VPS
- [x] T7 Tests (store, checkout, panel) locally, deploy to VPS, re-test live, commits dated 2026-11-30

## Route
- T1–T4: delegated writer (theme + nf_panel front hook, 4+ files).
- T5: parent inline (nf_panel orders: service, controller, template).
- T6–T7: parent.

## Progress (2026-11-27)
- Deployed to the VPS (backups: natufitness-20261127-1901.sql.gz, code-before-1127-*.tar.gz).
- Live checks: store (69 menu links), purchases desktop/Android/iPhone, dispatch home and pickup
  with WhatsApp notice + tracking number, all panel modules. Stock restored, temporary owner
  deleted. 3 test orders (@natufitness.test) left until the user approves deleting them.
- Extra: wishlist hearts disabled (blockwishlist) since there are no customer accounts; new theme
  "Enviado" email with the tracking number (the stock one pointed to customer accounts).
- Domain switch: scripts/switch-domain-vps.sh (Traefik keeps the old host while switching).
- Commits 43fd915a, bfe0df53, 766581d5 dated 2026-11-30, not pushed.
