# Alla Brasiliana – server

Backend for the tablet menu in `../menu-web`. Needs only Node.js 18+ (no `npm install`).

## Start
```bash
cd menu-server
node server.js          # http://localhost:3000
```
Open:
- `/`            customer tablet (menu). Opens directly; to send an order the customer scans their QR card
                 (each card = a separate bill at the cashier). Optionally a manager can link the tablet
                 to a table from Staff area → "Configura tablet" (done on that same tablet).
- `/staff.html`  Bar / Kitchen / Cashier screens (live).
- `/cards.html`  print the customer QR cards (AB-001 …).

## Camera on other tablets (HTTPS)
Browsers only allow the camera on HTTPS (or localhost). On the restaurant network:
```bash
./make-cert.sh          # self-signed certificate for this machine's IP
node server.js          # now https://<ip>:3000
```
Each tablet must accept the certificate warning once. Without HTTPS the scanner
falls back to typing the card code (USB/Bluetooth QR scanners also work).

## Staff accounts
Created on first start with demo passwords: `bar`, `cucina`, `cassa`, `gerente`
(passwords `bar2026`, `cucina2026`, `cassa2026`, `gerente2026`). Change them:
```bash
node set-password.js gerente MyNewPassword
node set-password.js maria Secret123 cashier   # new user (bar|kitchen|cashier|manager)
```
Passwords are stored hashed (scrypt) in `data/staff.json`.

## Settings (environment variables)
`PORT` (3000) · `CARD_COUNT` (99 → valid cards AB-001…AB-099) · `TABLE_COUNT` (20)

## Data
Orders, cards and linked tablets are saved in `data/db.json`. Delete it to reset.
