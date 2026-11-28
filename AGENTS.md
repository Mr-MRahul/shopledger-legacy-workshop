# ShopLedger

ShopLedger is a wholesale and retail billing, inventory, khata credit, and GST invoicing app. The server uses Node.js, CommonJS, and Express. The browser UI uses plain HTML, CSS, and JavaScript. The app stores its data in a local JSON file.

## Module map

- `server.js` serves the UI, mounts the JSON API, and serves printable invoices.
- `public/` contains the browser UI and its API calls.
- `routes/` handles products, orders, customer khata, and reports.
- `lib/` contains pricing, GST, coupon, inventory, order, ledger, invoice, reporting, date, and storage logic.
- `config.js` holds shop, tax, coupon, and inventory settings.
- `data/db.json` holds the working app data.

## Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs the app on port 3000 by default.
- `node --test` runs the built-in Node test runner.

## Change rules

- Write characterization tests before changing behavior.
- Change only the application module the ticket is about.
- Keep tests in memory. Tests must never touch `data/db.json`.
- Add no dependencies.
