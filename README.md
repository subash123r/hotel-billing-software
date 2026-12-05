# Hotel Billing Software

React + Vite + Tailwind CSS billing app. All data lives in the browser's LocalStorage. No backend, database, Firebase or API.

## Run

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually http://localhost:5173).

Production build: `npm run build`, then `npm run preview`.

## Features

- Dashboard: last-24-hour sales, bill count, items sold, lifetime sales, recent transactions, item-wise summary
- Menu: add, edit, delete, search. Price changes affect future bills only
- Billing: tap items, +/- or type quantity, remove lines, optional customer name, unique bill number, save, print
- Bill history: search by bill number, filter by date, view and reprint any bill

## How the key rules work

- Price snapshots: every saved bill stores its own item names, prices and totals, so editing or deleting menu items never changes old bills.
- Today's sales: a rolling 24-hour window (`bill.timestamp > now - 24h`), refreshed every 30 seconds. Older bills drop out of "today" but are never deleted.
- Lifetime sales: a separate counter (`hbs_lifetime`) updated on every saved bill. It never resets, and is rebuilt from the saved bills if it is ever lower than their sum.
- Duplicate bills: each draft bill has an ID that can only be saved once, and the save buttons are locked briefly after a click.
- Bill numbers: `INV-YYYYMMDD-0001`, using a running counter that never repeats.

## LocalStorage keys

`hbs_menu`, `hbs_bills`, `hbs_lifetime`, `hbs_bill_counter`

To start fresh, clear these keys in the browser's DevTools (Application > Local Storage).

## Customise

Edit `src/config.js` to change the hotel name, tagline, address and phone shown on receipts.
