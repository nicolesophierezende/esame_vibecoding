'use strict';

const Database = require('better-sqlite3');

function openDatabase({ filename, menuItems, legacyCustomers = [], legacySessions = {} }) {
  const db = new Database(filename);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      station TEXT NOT NULL,
      price REAL NOT NULL CHECK (price >= 0),
      position INTEGER NOT NULL,
      item_json TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS menu_items_category_position
      ON menu_items(category, position);

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      salt TEXT NOT NULL,
      hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customer_sessions (
      token TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      is_test INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS customer_sessions_created_at
      ON customer_sessions(created_at);
  `);

  const writeMenuItem = db.prepare(`
    INSERT INTO menu_items (id, category, station, price, position, item_json)
    VALUES (@id, @category, @station, @price, @position, @itemJson)
    ON CONFLICT(id) DO UPDATE SET
      category = excluded.category,
      station = excluded.station,
      price = excluded.price,
      position = excluded.position,
      item_json = excluded.item_json
  `);
  const deleteMenuItems = db.prepare('DELETE FROM menu_items WHERE id NOT IN (SELECT value FROM json_each(?))');
  const syncMenu = db.transaction((items) => {
    if (!Array.isArray(items) || items.length === 0) throw new Error('Menu catalog must not be empty');
    items.forEach((item, position) => {
      if (!item.id || !item.category || !item.station || !Number.isFinite(item.price)) {
        throw new Error(`Invalid menu item at position ${position}`);
      }
      writeMenuItem.run({
        id: item.id,
        category: item.category,
        station: item.station,
        price: item.price,
        position,
        itemJson: JSON.stringify(item)
      });
    });
    deleteMenuItems.run(JSON.stringify(items.map((item) => item.id)));
  });
  syncMenu(menuItems);

  const insertCustomer = db.prepare(`
    INSERT OR IGNORE INTO customers (id, name, email, salt, hash, created_at)
    VALUES (@id, @name, @email, @salt, @hash, @createdAt)
  `);
  const migrateCustomers = db.transaction((accounts) => {
    for (const account of accounts) {
      if (account.id && account.name && account.email && account.salt && account.hash) {
        insertCustomer.run({
          id: account.id,
          name: account.name,
          email: account.email,
          salt: account.salt,
          hash: account.hash,
          createdAt: account.createdAt || Date.now()
        });
      }
    }
  });
  migrateCustomers(legacyCustomers);

  const saveSession = db.prepare(`
    INSERT OR IGNORE INTO customer_sessions (token, customer_id, name, email, is_test, created_at)
    VALUES (@token, @customerId, @name, @email, @isTest, @createdAt)
  `);
  const migrateSessions = db.transaction((storedSessions) => {
    for (const [token, session] of Object.entries(storedSessions)) {
      if (!session.customerId || !session.name || !session.email || !session.createdAt) continue;
      saveSession.run({
        token,
        customerId: session.customerId,
        name: session.name,
        email: session.email,
        isTest: session.test ? 1 : 0,
        createdAt: session.createdAt
      });
    }
  });
  migrateSessions(legacySessions);

  const findCustomer = db.prepare('SELECT id, name, email, salt, hash, created_at AS createdAt FROM customers WHERE email = ?');
  const getSession = db.prepare(`
    SELECT customer_id AS customerId, name, email, is_test AS test, created_at AS createdAt
    FROM customer_sessions WHERE token = ?
  `);

  return {
    listMenuItems() {
      return db.prepare('SELECT item_json FROM menu_items ORDER BY position').all().map((row) => JSON.parse(row.item_json));
    },
    findCustomerByEmail(email) {
      return findCustomer.get(email);
    },
    createCustomer(customer) {
      return insertCustomer.run({
        id: customer.id,
        name: customer.name,
        email: customer.email,
        salt: customer.salt,
        hash: customer.hash,
        createdAt: customer.createdAt
      }).changes > 0;
    },
    saveCustomerSession(token, session) {
      saveSession.run({
        token,
        customerId: session.customerId,
        name: session.name,
        email: session.email,
        isTest: session.test ? 1 : 0,
        createdAt: session.createdAt
      });
    },
    getCustomerSession(token) {
      return getSession.get(token);
    },
    deleteCustomerSession(token) {
      db.prepare('DELETE FROM customer_sessions WHERE token = ?').run(token);
    },
    pruneCustomerSessions(olderThan) {
      db.prepare('DELETE FROM customer_sessions WHERE created_at <= ?').run(olderThan);
    },
    close() {
      db.close();
    }
  };
}

module.exports = { openDatabase };
