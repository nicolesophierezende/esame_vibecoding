// Sophie's – change or create a staff account
// Usage: node set-password.js <username> <new-password> [role]
// role: bar | kitchen | cashier | manager  (required only when creating a new user)
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const [username, password, role] = process.argv.slice(2);
const ROLES = ['bar', 'kitchen', 'cashier', 'manager'];
if (!username || !password) {
  console.log('Usage: node set-password.js <username> <new-password> [role]');
  process.exit(1);
}
if (password.length < 6) { console.error('Password must have at least 6 characters.'); process.exit(1); }

const file = path.join(__dirname, 'data', 'staff.json');
fs.mkdirSync(path.dirname(file), { recursive: true });
const staff = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.scryptSync(password, salt, 64).toString('hex');
const name = username.trim().toLowerCase();
let acc = staff.find((a) => a.username === name);
if (acc) {
  Object.assign(acc, { salt, hash }, role ? { role } : {});
} else {
  if (!ROLES.includes(role)) { console.error(`New user needs a role: ${ROLES.join(' | ')}`); process.exit(1); }
  staff.push({ username: name, role, salt, hash });
}
if (role && !ROLES.includes(role)) { console.error(`Role must be one of: ${ROLES.join(' | ')}`); process.exit(1); }
fs.writeFileSync(file, JSON.stringify(staff, null, 2));
console.log(`Saved user "${name}". Restart the server to apply.`);
