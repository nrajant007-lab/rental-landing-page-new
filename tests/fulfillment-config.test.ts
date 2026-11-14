import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeGooglePrivateKey, resolveSheetTitle } from '../lib/fulfillment';

const pem = '-----BEGIN PRIVATE KEY-----\nTESTKEY\n-----END PRIVATE KEY-----';

test('normalizes PEM copied with escaped newlines', () => {
 assert.equal(normalizeGooglePrivateKey(pem.replace(/\n/g, '\\n')), pem);
});

test('extracts a private_key value copied from the service-account JSON field', () => {
 assert.equal(normalizeGooglePrivateKey(JSON.stringify({private_key:pem})), pem);
 assert.equal(normalizeGooglePrivateKey(`"private_key": "${pem.replace(/\n/g, '\\n')}\n",`), pem);
});

test('uses the unique existing order/orders tab when singular and plural differ', () => {
 assert.equal(resolveSheetTitle('orders', ['order']), 'order');
 assert.equal(resolveSheetTitle('order', ['orders']), 'orders');
 assert.equal(resolveSheetTitle('orders', ['Archive', 'Orders']), 'Orders');
 assert.equal(resolveSheetTitle('orders', ['order', 'orders']), 'orders');
});
