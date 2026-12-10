# Sophie's – server

Backend for the tablet menu in `../menu-web` and the website in `../menu-site`. Needs Node.js 18+.

## Start
```bash
cd menu-server
npm install             # first time only
npm start               # http://localhost:3000
```
Open:
- `/`            customer tablet (menu). Tap the **Table** badge: the manager enters user + password
                 and picks the table of that tablet. Orders and the bill are tied to that table.
- `/staff.html`  Bar / Kitchen / Cashier screens (live). The manager sees all three and can also
                 set up the table of the tablet being used ("Set up tablet").
- `/online/`     Website: landing page + full menu (no login needed to browse).
                 To send an order the customer logs in or creates an account (email + password).
                 Test login: `gerente` / `gerente2026` (any manager account works as a test customer).
                 Three ways to order:
                 - **Take away**: pick-up time (today) + payment at the till (cash, card, Satispay)
                 - **At the table**: table number → goes straight to bar/kitchen, joins the table's bill
                 - **Booking**: day, time, people. The order waits ("table number missing") until the
                   customer, sitting at the table, enters the number in "My orders" and sends it.
                 Bar and kitchen get the tickets; the cashier sees Take away / Tables / Bookings.

On other devices in the restaurant use the LAN address printed at start (e.g. `http://192.168.1.20:3000/`).

## Staff accounts
Created on first start with demo passwords: `bar`, `cucina`, `cassa`, `gerente`
(passwords `bar2026`, `cucina2026`, `cassa2026`, `gerente2026`). Change them:
```bash
node set-password.js gerente MyNewPassword
node set-password.js maria Secret123 cashier   # new user (bar|kitchen|cashier|manager)
```
Staff passwords are stored hashed (scrypt) in `data/staff.json`.
Website customer accounts, hashed passwords, and login sessions are stored in SQLite at
`data/sophies.sqlite`. Existing `customers.json` accounts and saved customer sessions are
migrated into SQLite the first time the server starts.

## Settings (environment variables)
`PORT` (3000) · `TABLE_COUNT` (20 – also change `TABLE_COUNT` in `../menu-web/common.js`) · `DATA_DIR` (`./data`)

Opening hours, pick-up time slots, how many days ahead people can book and the max people per
booking: `RESTAURANT` at the top of `../menu-web/data.js`.

## Data
Menu items are stored in SQLite and served to both the tablet menu and website. The catalog is
synchronized from `../menu-web/data.js` whenever the server starts, so edit that file and restart
to update menu items. Customer accounts and sessions are in `data/sophies.sqlite`.
Orders, open tables and linked tablets remain in `data/db.json`.
