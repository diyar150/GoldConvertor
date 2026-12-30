const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const {
    calculateInvoice,
    nextInvoiceNumber,
    normalizeWhatsappPhone
} = require('../tools/invoice-maker/invoice-maker.js');

test('ships the PDF renderer beside the invoice page for static hosting', () => {
    const invoiceDirectory = path.join(__dirname, '../tools/invoice-maker');
    const invoiceHtml = fs.readFileSync(path.join(invoiceDirectory, 'index.html'), 'utf8');
    const rendererPath = path.join(invoiceDirectory, 'vendor/html2pdf.bundle.min.js');

    assert.match(invoiceHtml, /src=["']\.\/vendor\/html2pdf\.bundle\.min\.js["']/);
    assert.ok(fs.statSync(rendererPath).size > 0);
});

test('configures Wrangler to deploy the built static site as Worker assets', () => {
    const configPath = path.join(__dirname, '../wrangler.jsonc');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

    assert.equal(config.assets.directory, './dist');
    assert.equal(config.pages_build_output_dir, undefined);
});

test('calculates line totals, subtotal, percentage discount, and grand total', () => {
    const result = calculateInvoice([
        { name: 'Item one', quantity: 2, unitPrice: 10 },
        { name: 'Item two', quantity: 3, unitPrice: 20 }
    ], 10, 'percent');

    assert.deepEqual(result.rows.map((row) => row.total), [20, 60]);
    assert.equal(result.subtotal, 80);
    assert.equal(result.discount, 8);
    assert.equal(result.total, 72);
});

test('caps discounts at the subtotal and validates discount inputs', () => {
    const result = calculateInvoice([{ name: 'Item', quantity: 2, unitPrice: 5 }], 20, 'amount');

    assert.equal(result.subtotal, 10);
    assert.equal(result.discount, 10);
    assert.equal(result.total, 0);
    assert.throws(() => calculateInvoice([], -1), RangeError);
    assert.throws(() => calculateInvoice([], 10, 'invalid'), RangeError);
});

test('rounds each line and the invoice total to the selected currency precision', () => {
    const dinar = calculateInvoice([{ name: 'Item', quantity: 1, unitPrice: 0.6 }]);
    const dollar = calculateInvoice([{ name: 'Item', quantity: 1, unitPrice: 0.005 }], 0, 'amount', 'USD');

    assert.equal(dinar.rows[0].total, 1);
    assert.equal(dinar.total, 1);
    assert.equal(dollar.rows[0].total, 0.01);
    assert.equal(dollar.total, 0.01);
    assert.throws(() => calculateInvoice([{ name: 'Item', quantity: 1e308, unitPrice: 2 }]), RangeError);
});

test('allocates increasing invoice numbers and prevents unsafe number overflow', () => {
    assert.equal(nextInvoiceNumber(null), 1001);
    assert.equal(nextInvoiceNumber(1001), 1002);
    assert.equal(nextInvoiceNumber(1001, 5000), 5001);
    assert.throws(() => nextInvoiceNumber(Number.MAX_SAFE_INTEGER), RangeError);
});

test('converts Iraqi local phone formats to WhatsApp international digits', () => {
    assert.equal(normalizeWhatsappPhone('0750 123 4567'), '9647501234567');
    assert.equal(normalizeWhatsappPhone('+964 750 123 4567'), '9647501234567');
    assert.equal(normalizeWhatsappPhone('+964 0750 123 4567'), '9647501234567');
    assert.equal(normalizeWhatsappPhone('123'), null);
    assert.equal(normalizeWhatsappPhone('123456789'), null);
});
