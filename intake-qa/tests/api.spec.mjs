import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

const lead = { name: 'Demo lead', email: 'sample@example.test', source: 'website' };

function submit(request, key, data = lead, mode) {
  const headers = { 'Idempotency-Key': key };
  if (mode) headers['x-demo-crm'] = mode;
  return request.post('/api/leads', { data, headers });
}

test('invalid fields return 422 and identify the fields', async ({ request }) => {
  const result = await submit(request, randomUUID(), { ...lead, name: ' ', email: 'invalid' });
  expect(result.status()).toBe(422);
  expect(await result.json()).toEqual({ error: 'invalid_lead', fields: ['name', 'email'] });
});

test('malformed JSON returns 400', async ({ request }) => {
  const result = await request.post('/api/leads', {
    data: Buffer.from('{'),
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': randomUUID() }
  });
  expect(result.status()).toBe(400);
  expect(await result.json()).toEqual({ error: 'malformed_json' });
});

test('concurrent duplicates return one creation and the same receipt', async ({ request }) => {
  const key = randomUUID();
  const [first, second] = await Promise.all([submit(request, key), submit(request, key)]);
  expect([first.status(), second.status()].sort()).toEqual([200, 201]);
  expect(await first.json()).toEqual(await second.json());
});

test('same key with changed content returns a conflict', async ({ request }) => {
  const key = randomUUID();
  expect((await submit(request, key)).status()).toBe(201);
  const result = await submit(request, key, { ...lead, source: 'referral' });
  expect(result.status()).toBe(409);
  expect(await result.json()).toEqual({ error: 'idempotency_conflict' });
});

test('a temporary failure before the CRM write can be retried', async ({ request }) => {
  const key = randomUUID();
  const before = await (await request.get('/_test/crm')).json();
  expect((await submit(request, key, lead, 'busy-once')).status()).toBe(503);
  expect(await (await request.get('/_test/crm')).json()).toEqual(before);
  const retry = await submit(request, key, lead, 'busy-once');
  expect(retry.status()).toBe(201);
  const after = await (await request.get('/_test/crm')).json();
  expect(after.leadIds).toHaveLength(before.leadIds.length + 1);
  expect(after.leadIds).toContain((await retry.json()).leadId);
});
