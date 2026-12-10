'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { openDatabase } = require('./database');

test('menu, customer accounts and sessions persist in SQLite', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sophies-db-'));
  const filename = path.join(dir, 'test.sqlite');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  const menu = [
    { id: 'item-1', category: 'drinks', station: 'bar', price: 2, name: { en: 'Water' } },
    { id: 'item-2', category: 'mains', station: 'kitchen', price: 12, name: { en: 'Pasta' } }
  ];
  const customer = {
    id: 'C1', name: 'Sophie Guest', email: 'guest@example.com',
    salt: 'salt', hash: 'hash', createdAt: 123
  };
  let database = openDatabase({
    filename,
    menuItems: menu,
    legacyCustomers: [customer],
    legacySessions: {
      'legacy-token': {
        customerId: customer.id, name: customer.name, email: customer.email, createdAt: 321
      }
    }
  });

  assert.deepEqual(database.listMenuItems(), menu);
  assert.equal(database.findCustomerByEmail('GUEST@example.com').id, customer.id);
  assert.equal(database.getCustomerSession('legacy-token').customerId, customer.id);
  assert.equal(database.createCustomer({ ...customer, id: 'C2' }), false);
  database.saveCustomerSession('token-1', {
    customerId: customer.id, name: customer.name, email: customer.email, createdAt: 456
  });
  database.pruneCustomerSessions(400);
  assert.equal(database.getCustomerSession('legacy-token'), undefined);
  database.close();

  const updatedMenu = [{ ...menu[0], price: 3 }];
  database = openDatabase({ filename, menuItems: updatedMenu });
  assert.deepEqual(database.listMenuItems(), updatedMenu);
  assert.equal(database.getCustomerSession('token-1').customerId, customer.id);
  database.deleteCustomerSession('token-1');
  assert.equal(database.getCustomerSession('token-1'), undefined);
  database.close();
});
