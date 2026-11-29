'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function product(stock, reserved = 0) {
  return { id: 1, sku: 'SKU-1', name: 'Test Product', hsn: '1006', price: 100, stock, reserved };
}

test('inventory.check allows exact sellable quantity and rejects quantities above it', () => {
  const p = product(1);

  assert.deepEqual(inventory.check([p], [{ id: 1, qty: 1 }]), { ok: true });
  assert.deepEqual(inventory.check([p], [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Test Product is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: inventory.check accepts qty 0 when sellable stock is 1', () => {
  assert.deepEqual(inventory.check([product(1)], [{ id: 1, qty: 0 }]), { ok: true });
});

test('inventory.check allows the last unit after subtracting reserved stock', () => {
  assert.deepEqual(inventory.check([product(4, 3)], [{ id: 1, qty: 1 }]), { ok: true });
});

test('selling exactly sellable stock is allowed and cancelling restores it only once', () => {
  const p = product(5, 2);
  const items = [{ id: p.id, sku: p.sku, name: p.name, hsn: p.hsn, price: p.price, qty: 3 }];
  const db = {
    products: [p],
    orders: [{ id: 1001, status: 'pending', paymentMode: 'cash', items }]
  };

  assert.deepEqual(inventory.check(db.products, items), { ok: true });
  inventory.reserve(db.products, items);
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 2, reserved: 2 });

  const firstCancel = orders.cancel(db, 1001, 'Customer cancelled');
  assert.equal(firstCancel.ok, true);
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 5, reserved: 2 });

  const secondCancel = orders.cancel(db, 1001, 'Duplicate cancellation');
  assert.equal(secondCancel.ok, false);
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 5, reserved: 2 });
});

test('reserve then cancel pending order restores stock once and leaves other reservations unchanged', () => {
  const p = product(10, 3);
  // routes/orders.js stores line items with id, sku, name, hsn, price, and qty.
  const items = [{ id: p.id, sku: p.sku, name: p.name, hsn: p.hsn, price: p.price, qty: 2 }];
  const db = {
    products: [p],
    orders: [{ id: 1001, status: 'pending', paymentMode: 'cash', items }]
  };

  const before = { stock: p.stock, reserved: p.reserved };
  inventory.reserve(db.products, items);
  const afterReserve = { stock: p.stock, reserved: p.reserved };
  const cancelResult = orders.cancel(db, 1001, 'Customer cancelled');
  const afterCancel = { stock: p.stock, reserved: p.reserved };

  assert.deepEqual(before, { stock: 10, reserved: 3 });
  assert.deepEqual(afterReserve, { stock: 8, reserved: 3 });
  assert.equal(cancelResult.ok, true);
  assert.equal(cancelResult.order.status, 'cancelled');
  assert.deepEqual(afterCancel, { stock: 10, reserved: 3 });

  const secondCancel = orders.cancel(db, 1001, 'Duplicate cancellation');
  assert.equal(secondCancel.ok, false);
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 10, reserved: 3 });
});
