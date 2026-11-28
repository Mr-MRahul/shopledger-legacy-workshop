const assert = require('node:assert/strict');
const test = require('node:test');
const invoice = require('../lib/invoice');
const reports = require('../lib/reports');

test('SAVE10 discounts the subtotal before GST', () => {
  const result = invoice.computeInvoiceFigures({
    coupon: 'SAVE10',
    items: [{ name: 'Rice', hsn: '1006', price: 1020, qty: 1 }]
  });

  assert.equal(result.discount, 102);
  assert.equal(result.tax, 45.90);
  assert.equal(result.total, 963.90);
});

test('SAVE10 is capped at 150', () => {
  const result = invoice.computeInvoiceFigures({
    coupon: 'SAVE10',
    items: [{ name: 'Rice', hsn: '1006', price: 2240, qty: 1 }]
  });

  assert.equal(result.discount, 150);
  assert.equal(result.tax, 104.50);
  assert.equal(result.total, 2194.50);
});

test('undiscounted items use their HSN GST rates', () => {
  const result = invoice.computeInvoiceFigures({
    items: [
      { name: 'Rice', hsn: '1006', price: 100, qty: 1 },
      { name: 'Ghee', hsn: '0405', price: 100, qty: 1 }
    ]
  });

  assert.deepEqual(result.rows.map(row => row.gstPercent), [5, 12]);
  assert.equal(result.tax, 17);
  assert.equal(result.total, 217);
});

test('an undiscounted 18% item splits GST evenly', () => {
  const result = invoice.computeInvoiceFigures({
    items: [{ name: 'Tea', hsn: '0902', price: 500, qty: 1 }]
  });

  assert.equal(result.tax, 90);
  assert.equal(result.cgst, 45);
  assert.equal(result.sgst, 45);
  assert.equal(result.total, 590);
});

test('a mixed-HSN invoice applies the coupon before GST and matches the order ledger', () => {
  const order = {
    id: 1001,
    coupon: 'SAVE10',
    subtotal: 1000,
    discount: 100,
    tax: 70.20,
    total: 970.20,
    items: [
      { name: 'Rice', sku: 'RICE', hsn: '1006', price: 300, qty: 2 },
      { name: 'Ghee', sku: 'GHEE', hsn: '0405', price: 400, qty: 1 }
    ]
  };

  const figures = invoice.computeInvoiceFigures(order);
  assert.deepEqual(figures.rows.map(row => [row.gstPercent, row.lineTax]), [[5, 27], [12, 43.20]]);
  assert.equal(figures.cgst, 35.10);
  assert.equal(figures.sgst, 35.10);
  assert.equal(figures.total, order.total);

  const reconciliation = reports.getGstReconciliation({ orders: [order] });
  assert.equal(reconciliation.mismatchCount, 0);
  assert.doesNotMatch(invoice.render(order), /Accountant Reconciliation Notice/);
});
