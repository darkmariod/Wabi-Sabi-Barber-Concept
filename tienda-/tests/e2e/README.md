# NatuFitness end-to-end checks

Browser checks of the store with Playwright. They use the browsers already in the local Playwright cache, so nothing is downloaded.

```bash
cd tienda-/tests/e2e && npm install
```

## Scripts

| Script | What it checks | Writes data? |
|---|---|---|
| `store.js` | Home, every catalog in the menu, one product per catalog, filters, search, footer extras, mobile menu | No |
| `checkout.js` | Guest purchase with bank transfer, with `VP=desktop\|android\|iphone` and `SHIP=home\|pickup` | Yes: one order with an `@natufitness.test` email |
| `panel.js` | Every Mi Tienda module as an owner-profile account; `ORDERS="REF:home,REF:pickup,REF:cancel"` walks those orders | Yes, and deletes what it creates (product, catalogs, banner) |

## Examples

```bash
BASE=http://localhost:8088 node store.js
```

```bash
BASE=https://natufitness.sevenbarber.app VP=iphone SHIP=pickup node checkout.js
```

```bash
BASE=https://natufitness.sevenbarber.app CREDS=/path/qa.env ORDERS="ABCDEFGHI:home" node panel.js
```

## Credentials file

`CREDS` is a file outside the repository with two lines:

```
QA_EMAIL=...
QA_PASSWORD=...
```

The account must use the Dueño profile, not the main admin. Create it only for the test and delete it afterwards.

## Cleanup

- Test orders use `@natufitness.test` emails. Remove them with `setup-owner.php --purge-demo-orders`, running `--dry-run` first.
- Delivered test orders take stock out, so put it back afterwards.
